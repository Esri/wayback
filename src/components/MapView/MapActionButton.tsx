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

// import {
//     selectAnimationStatus,
//     selectIsAnimationPlaying,
// } from '@shared/store/UI/selectors';
import {
    selectAnimationStatus,
    selectIsAnimationPlaying,
} from '@store/AnimationMode/reducer';
import { useAppSelector } from '@store/configureStore';
import classNames from 'classnames';
import React, { FC } from 'react';
type Props = {
    /**
     * tooltip of the button
     */
    tooltip: string;
    /**
     * if true, show loading indicator
     */
    showLoadingIndicator?: boolean;
    /**
     * if true, the button should be disabled
     */
    disabled?: boolean;
    /**
     * marging space on top
     */
    topMarging?: number;
    /**
     * children element, can be be text or svg icon elements
     */
    children?: React.ReactNode;
    /**
     * emits when user clicks on the button
     * @returns
     */
    onClickHandler: () => void;
};

export const MapActionButton: FC<Props> = ({
    tooltip,
    showLoadingIndicator,
    disabled,
    topMarging,
    children,
    onClickHandler,
}) => {
    const isAnimationPlaying = useAppSelector(selectIsAnimationPlaying);

    return (
        <button
            className={classNames('relative block z-10', {
                hidden: isAnimationPlaying,
            })}
            style={{
                marginTop: topMarging || 1,
            }}
            title={tooltip}
            onClick={disabled ? undefined : onClickHandler}
            aria-label={tooltip}
            // use aria-disabled instead of the disabled attribute so the button keeps
            // keyboard focus while it is temporarily disabled (e.g. capturing a screenshot)
            aria-disabled={disabled || undefined}
        >
            <div
                className={classNames(
                    'w-map-action-button-size h-map-action-button-size flex items-center justify-center bg-custom-background',
                    disabled ? 'cursor-default' : 'cursor-pointer'
                )}
            >
                {showLoadingIndicator ? (
                    <div className="w-full h-full flex items-center justify-center text-center">
                        <calcite-loader
                            label={'loading'}
                            scale="m"
                            inline
                            style={{ marginRight: 0 } as React.CSSProperties}
                        />
                    </div>
                ) : (
                    children
                )}
            </div>
        </button>
    );
};
