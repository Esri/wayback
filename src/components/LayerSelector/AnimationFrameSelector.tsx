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

import React, { FC } from 'react';
import {
    getLayerSelectorContainerStyle,
    LAYER_SELECTOR_BUTTON_CLASSNAME,
} from './helpers';

type Props = {
    /**
     * release date of the wayback item displayed as the text of this item
     */
    releaseDateLabel: string;
    /**
     * if true, this frame is the one currently displayed on the map
     */
    isActive: boolean;
    /**
     * if true, this frame is excluded from the animation
     */
    isExcluded: boolean;
    /**
     * if true, user can't change the active frame (e.g. while the animation is playing)
     */
    disabled: boolean;
    /**
     * accessible label of the button that sets this frame as the active frame
     */
    label: string;
    /**
     * accessible label of the checkbox that includes/excludes this frame from the animation
     */
    checkboxLabel: string;
    /**
     * emits when user clicks the item to set this frame as the active frame
     */
    onClick: () => void;
    /**
     * emits when user toggles the checkbox to include/exclude this frame from the animation
     */
    onToggle: () => void;
};

/**
 * An item in the list of animation frames. It has the same look as `LayerSelector`,
 * with a checkbox before the release date to include/exclude the frame from the animation.
 * The checkbox and the main button are siblings because interactive elements can't be nested.
 */
export const AnimationFrameSelector: FC<Props> = ({
    releaseDateLabel,
    isActive,
    isExcluded,
    disabled,
    label,
    checkboxLabel,
    onClick,
    onToggle,
}) => {
    const { className, style } = getLayerSelectorContainerStyle({
        showBoarderOnLeft: isActive,
    });

    return (
        <div className={className} style={{ ...style, paddingLeft: '.5rem' }}>
            <button
                type="button"
                role="checkbox"
                aria-checked={!isExcluded}
                aria-label={checkboxLabel}
                className="flex items-center cursor-pointer text-white"
                onClick={onToggle}
            >
                {isExcluded ? (
                    <calcite-icon icon="square" scale="s" />
                ) : (
                    <calcite-icon icon="check-square" scale="s" />
                )}
            </button>

            <button
                type="button"
                className={LAYER_SELECTOR_BUTTON_CLASSNAME}
                style={{
                    cursor: disabled ? 'unset' : 'pointer',
                }}
                aria-label={label}
                aria-current={isActive || undefined}
                aria-disabled={disabled || undefined}
                onClick={onClick}
            >
                <span>{releaseDateLabel}</span>
            </button>
        </div>
    );
};
