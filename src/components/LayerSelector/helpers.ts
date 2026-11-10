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

import './LayerSelector.css';
import React from 'react';
import classnames from 'classnames';

type LayerSelectorStyleOptions = {
    isSelected?: boolean;
    showArrowOnLeft?: boolean;
    showBoarderOnLeft?: boolean;
};

/**
 * class names of the main button inside of a layer selector item, it fills the remaining space of the item
 */
export const LAYER_SELECTOR_BUTTON_CLASSNAME =
    'flex items-center flex-grow h-full min-w-0 px-2 text-left';

/**
 * Returns the class names and inline style of the container of a layer selector item,
 * shared by the `LayerSelector` and `AnimationFrameSelector` components.
 */
export const getLayerSelectorContainerStyle = ({
    isSelected = false,
    showArrowOnLeft = false,
    showBoarderOnLeft = false,
}: LayerSelectorStyleOptions): {
    className: string;
    style: React.CSSProperties;
} => {
    return {
        className: classnames('layer-selector', {
            'is-selected': isSelected,
            'is-arrow-on-left': showArrowOnLeft,
        }),
        style: {
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            height: '38px',
            margin: '.5rem 0',
            backgroundColor: isSelected ? '#2267AE' : '#1C1C1C',
            color: isSelected ? '#fff' : 'unset',
            borderLeft:
                (!showArrowOnLeft && isSelected) || showBoarderOnLeft
                    ? ' 4px solid #fff'
                    : '4px solid transparent',
            borderRight:
                showArrowOnLeft && isSelected
                    ? ' 4px solid #fff'
                    : '4px solid transparent',
            boxSizing: 'border-box',
        },
    };
};
