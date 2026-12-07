/* Copyright 2024-2026 Esri
 *
 * Licensed under the Apache License Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import classNames from 'classnames';
import React, {
    useState,
    useRef,
    useCallback,
    useMemo,
    useEffect,
} from 'react';
import { useTranslation } from 'react-i18next';

/**
 * type for the dragging state of the slider handles, can be 'min', 'max', or null when no handle is being dragged
 */
export type SliderHandleType = 'min' | 'max' | null;

type SliderProps = {
    /**
     * Minimum value of the slider, default to 1 if not provided
     */
    min?: number;
    /**
     * Maximum value of the slider, default to 23 if not provided
     */
    max?: number;
    /**
     * Default start value for the slider handle, default to min if not provided
     */
    defaultStart?: number;
    /**
     * Default end value for the slider handle, default to max if not provided
     */
    defaultEnd?: number;
    /**
     * If true, the handles are removed from the tab order and ignore keyboard input
     */
    disabled?: boolean;
    /**
     * emits the current start and end values when user finishes dragging either of the handles
     * @param start
     * @param end
     * @returns
     */
    onChange: (start: number, end: number) => void;
    /**
     * Emits which handle is being dragged whenever user drags either of the handles, emits null when user stops dragging.
     * This is useful if the parent component wants to show some helper UI based on which handle is being dragged.
     * @param handleOnDragging
     * @returns
     */
    draggedHandleOnChange: (handleOnDragging: SliderHandleType) => void;
};

interface HandleProps {
    position: number;
    value: number;
    /**
     * lowest value this handle can currently take
     */
    valueMin: number;
    /**
     * highest value this handle can currently take
     */
    valueMax: number;
    /**
     * accessible label of this handle
     */
    label: string;
    disabled: boolean;
    isDragging: boolean;
    onMouseDown: (e: React.MouseEvent) => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
    onFocus: () => void;
    onBlur: () => void;
    type: 'min' | 'max';
    isAdjacent: boolean;
}

const Handle: React.FC<HandleProps> = ({
    position,
    value,
    valueMin,
    valueMax,
    label,
    disabled,
    isDragging,
    onMouseDown,
    onKeyDown,
    onFocus,
    onBlur,
    type,
    isAdjacent,
}) => {
    // Adjust label position when handles are adjacent to prevent overlap
    const labelTransform =
        isAdjacent && type === 'min' ? 'translateX(-75%)' : 'translateX(-50%)';

    return (
        <>
            <div
                role="slider"
                tabIndex={disabled ? -1 : 0}
                aria-disabled={disabled || undefined}
                aria-label={label}
                aria-valuemin={valueMin}
                aria-valuemax={valueMax}
                aria-valuenow={value}
                aria-orientation="horizontal"
                onMouseDown={onMouseDown}
                onKeyDown={onKeyDown}
                onFocus={onFocus}
                onBlur={onBlur}
                style={{
                    position: 'absolute',
                    left: `${position}%`,
                    transform: 'translateX(-50%)',
                    width: '14px',
                    height: '14px',
                    backgroundColor: isDragging
                        ? 'var(--calcite-color-brand)'
                        : '#2b2b2b',
                    border: `2px solid ${isDragging ? 'var(--calcite-color-brand)' : '#9e9e9e'}`,
                    borderRadius: '50%',
                    cursor: isDragging ? 'grabbing' : 'grab',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                    zIndex: isDragging ? 3 : 2,
                }}
            />
            <span
                // value is already exposed through aria-valuenow of the handle
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    left: `${position}%`,
                    transform: labelTransform,
                    top: '-8px',
                    fontSize: '12px',
                    pointerEvents: 'none',
                    userSelect: 'none',
                }}
            >
                {value}
            </span>
        </>
    );
};

export const Slider: React.FC<SliderProps> = ({
    min = 1,
    max = 23,
    defaultStart = 1,
    defaultEnd = 23,
    disabled = false,
    onChange,
    draggedHandleOnChange,
}) => {
    const { t } = useTranslation();
    const [startValue, setStartValue] = useState(defaultStart);
    const [endValue, setEndValue] = useState(defaultEnd);
    const [dragging, setDragging] = useState<SliderHandleType>(null);
    /**
     * the handle that currently has keyboard focus. Tracked separately from `dragging`
     * so that focusing a handle shows the same helper UI without attaching mouse listeners.
     */
    const [focusedHandle, setFocusedHandle] = useState<SliderHandleType>(null);
    const trackRef = useRef<HTMLDivElement>(null);

    /**
     * This function converts a value to a position percentage for rendering the handles and highlighted range on the slider.
     * @param value
     * @returns
     */
    const getPositionFromValue = (value: number) => {
        return ((value - min) / (max - min)) * 100;
    };

    /**
     * This function converts a clientX position from a mouse event to a corresponding value on the slider,
     * based on the slider's track dimensions and the defined min/max values.
     * @param clientX
     * @returns
     */
    const getValueFromPosition = (clientX: number) => {
        if (!trackRef.current) return min;

        // Get the bounding rectangle of the slider track to calculate the relative position of the mouse event
        const rect = trackRef.current.getBoundingClientRect();

        // Calculate the percentage position of the mouse event within the track, clamping it between 0 and 1
        const percentage = Math.max(
            0,
            Math.min(1, (clientX - rect.left) / rect.width)
        );

        // Convert the percentage to a value within the defined min and max range, rounding to the nearest integer
        const value = Math.round(min + percentage * (max - min));

        // Clamp the value to ensure it stays within the defined min and max bounds
        return Math.max(min, Math.min(max, value));
    };

    // Calculate the position percentages for both handles based on their current values
    const startPosition = getPositionFromValue(startValue);
    const endPosition = getPositionFromValue(endValue);

    // Check if handles are adjacent (next to each other)
    const isAdjacent = endValue - startValue === 1;

    /**
     * Initiates the dragging interaction when a handle is pressed.
     * Prevents default to avoid text selection during drag.
     */
    const handleMouseDown =
        (handle: SliderHandleType) => (e: React.MouseEvent) => {
            e.preventDefault();
            setDragging(handle);
        };

    /**
     * Ends the dragging interaction when mouse button is released.
     */
    const handleMouseUp = useCallback(() => {
        // console.log('Mouse up, end dragging');
        setDragging(null);
    }, []);

    /**
     * Handles the mouse movement during drag operation.
     * Updates the appropriate handle value while preventing overlap between handles.
     */
    const handleMouseMove = useCallback(
        (e: MouseEvent) => {
            if (!dragging) return;

            const newValue = getValueFromPosition(e.clientX);

            if (dragging === 'min') {
                // Prevent overlap: start must be at least 1 less than end
                const clampedValue = Math.min(newValue, endValue - 1);
                setStartValue(clampedValue);
                onChange?.(clampedValue, endValue);
            } else {
                // Prevent overlap: end must be at least 1 more than start
                const clampedValue = Math.max(newValue, startValue + 1);
                setEndValue(clampedValue);
                onChange?.(startValue, clampedValue);
            }
        },
        [dragging, startValue, endValue]
    );

    /**
     * Handles keyboard interaction for a slider handle, following the WAI-ARIA slider pattern:
     * Arrow keys move by 1, Page Up/Down by 5, Home/End jump to the lowest/highest allowed value.
     */
    const handleKeyDown =
        (handle: 'min' | 'max') => (e: React.KeyboardEvent) => {
            if (disabled) return;

            const current = handle === 'min' ? startValue : endValue;

            // the range each handle can move within, preventing overlap between handles
            const lowest = handle === 'min' ? min : startValue + 1;
            const highest = handle === 'min' ? endValue - 1 : max;

            let next: number;

            switch (e.key) {
                case 'ArrowRight':
                case 'ArrowUp':
                    next = current + 1;
                    break;
                case 'ArrowLeft':
                case 'ArrowDown':
                    next = current - 1;
                    break;
                case 'PageUp':
                    next = current + 5;
                    break;
                case 'PageDown':
                    next = current - 5;
                    break;
                case 'Home':
                    next = lowest;
                    break;
                case 'End':
                    next = highest;
                    break;
                default:
                    return;
            }

            e.preventDefault();

            next = Math.max(lowest, Math.min(highest, next));

            if (next === current) return;

            if (handle === 'min') {
                setStartValue(next);
                onChange?.(next, endValue);
            } else {
                setEndValue(next);
                onChange?.(startValue, next);
            }
        };

    // Generate tick marks
    const ticks = useMemo(() => {
        const tickArray = [];
        for (let i = min; i <= max; i++) {
            tickArray.push(i);
        }
        return tickArray;
    }, [min, max]);

    /**
     * Sets up and tears down document-level event listeners for drag operations.
     * Only active when a handle is being dragged.
     */
    useEffect(() => {
        if (dragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);

            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [dragging, handleMouseMove, handleMouseUp]);

    useEffect(() => {
        // treat a keyboard-focused handle the same as a dragged one so the helper UI is shown for keyboard users too
        draggedHandleOnChange(dragging || focusedHandle);
    }, [dragging, focusedHandle]);

    return (
        <div className="w-full px-2">
            <div className="relative h-[36px] flex items-center z-20">
                {/* Track */}
                <div
                    ref={trackRef}
                    className="absolute w-full h-[2px] bg-[#4a4a4a] cursor-pointer"
                />

                {/* Highlighted Range */}
                <div
                    className="absolute h-[2px] bg-[var(--calcite-color-brand)] pointer-events-none"
                    style={{
                        left: `${startPosition}%`,
                        width: `${endPosition - startPosition}%`,
                    }}
                />

                {/* Start Handle */}
                <Handle
                    position={startPosition}
                    value={startValue}
                    valueMin={min}
                    valueMax={endValue - 1}
                    label={t('min_zoom_level_slider')}
                    disabled={disabled}
                    isDragging={dragging === 'min'}
                    onMouseDown={handleMouseDown('min')}
                    onKeyDown={handleKeyDown('min')}
                    onFocus={() => setFocusedHandle('min')}
                    onBlur={() => setFocusedHandle(null)}
                    type="min"
                    isAdjacent={isAdjacent}
                />

                {/* End Handle */}
                <Handle
                    position={endPosition}
                    value={endValue}
                    valueMin={startValue + 1}
                    valueMax={max}
                    label={t('max_zoom_level_slider')}
                    disabled={disabled}
                    isDragging={dragging === 'max'}
                    onMouseDown={handleMouseDown('max')}
                    onKeyDown={handleKeyDown('max')}
                    onFocus={() => setFocusedHandle('max')}
                    onBlur={() => setFocusedHandle(null)}
                    type="max"
                    isAdjacent={isAdjacent}
                />

                {/* Tick Marks */}
                {ticks.map((tick) => {
                    const isInRange = tick >= startValue && tick <= endValue;
                    return (
                        <div
                            key={tick}
                            className={classNames(
                                'absolute -translate-x-1/2 w-[2px] h-1 pointer-events-none',
                                {
                                    'bg-[var(--calcite-color-brand)]':
                                        isInRange,
                                    'bg-[#757575]': !isInRange,
                                }
                            )}
                            style={{
                                left: `${getPositionFromValue(tick)}%`,
                            }}
                        />
                    );
                })}
            </div>
        </div>
    );
};
