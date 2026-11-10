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

import React, { FC, useMemo, useRef } from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import { CloseButton } from '@components/CloseButton';

type DimensionInfoProps = {
    width: number;
    height: number;
    onClick: () => void;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
};

/**
 * size of the icon that will be used to preview the dimension
 */
const DIMENSION_ICON_SIZE = 32;

/**
 * this is the max size of the output video that we support
 */
const MAX_SIZE_OUTPUT_VIDEO = 1920;

const DimensionInfo: FC<DimensionInfoProps> = ({
    width,
    height,
    onClick,
    onMouseEnter,
    onMouseLeave,
}) => {
    const { t } = useTranslation();

    const getDimensionIcon = () => {
        return (
            <div className="flex items-center justify-center w-[32px] h-[32px] mr-2">
                <div
                    className="bg-custom-foreground"
                    style={{
                        width:
                            DIMENSION_ICON_SIZE *
                            (width / MAX_SIZE_OUTPUT_VIDEO),
                        height:
                            DIMENSION_ICON_SIZE *
                            (height / MAX_SIZE_OUTPUT_VIDEO),
                    }}
                ></div>
            </div>
        );
    };

    return (
        <button
            type="button"
            className="flex items-center opacity-70 hover:opacity-100 focus-visible:opacity-100 cursor-pointer w-full justify-center py-[2px]"
            onClick={onClick}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            // show the same preview for keyboard users when the option receives focus
            onFocus={onMouseEnter}
            onBlur={onMouseLeave}
            aria-label={t('download_animation_with_size', { width, height })}
        >
            {getDimensionIcon()}
            <span className=" text-xs hover:underline">
                {width} x {height}
            </span>
        </button>
    );
};

type Props = {
    /**
     * emits when user hovers an option list item
     * @param size [width, height] of output video
     * @returns void
     */
    onMouseEnter: (sizes?: number[]) => void;
    onMouseLeave: () => void;
    /**
     * emits when user clicks an option list item
     * @param size [width, height] of output video
     * @returns void
     */
    onClick: (sizes?: number[]) => void;
    closeButtonOnClick: () => void;
};

export const DownloadOptionsList: FC<Props> = ({
    onMouseEnter,
    onMouseLeave,
    onClick,
    closeButtonOnClick,
}) => {
    const { t } = useTranslation();

    const options = useMemo(() => {
        return [
            {
                title: t('horizontal'),
                dimensions: [
                    [1920, 1080], // aspect ratio 16:9
                    [1080, 720], // aspect ratio 3:2
                ],
            },
            {
                title: t('square'),
                dimensions: [
                    [1080, 1080], // aspect ratio 1:1
                    [720, 720], // aspect ratio 1:1
                ],
            },
            {
                title: t('vertical'),
                dimensions: [
                    [1080, 1920], // aspect ratio 9:16
                    [720, 1080], // aspect ratio 2:3
                ],
            },
        ];
    }, []);

    return (
        <div
            className={classNames(
                'absolute top-0 right-0 w-48 pt-16 bg-custom-background text-custom-foreground'
            )}
        >
            <CloseButton onClick={closeButtonOnClick} />
            <div className="relative w-full p-2">
                {options.map((d) => {
                    const { title, dimensions } = d;

                    return (
                        <div className="text-center mb-3" key={title}>
                            <h4 className="uppercase text-sm text-custom-light-blue-50 pointer-events-none">
                                {title}
                            </h4>
                            <div className="w-full">
                                {dimensions.map((size) => {
                                    const [w, h] = size;

                                    return (
                                        <DimensionInfo
                                            key={`${w}-${h}`}
                                            width={w}
                                            height={h}
                                            onClick={onClick.bind(null, size)}
                                            onMouseEnter={onMouseEnter.bind(
                                                null,
                                                size
                                            )}
                                            onMouseLeave={onMouseLeave}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
