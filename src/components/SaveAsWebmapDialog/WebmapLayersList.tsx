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

import { WaybackItem } from '@esri/wayback-core';
import classNames from 'classnames';
import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

type Props = {
    activeWaybackItem: WaybackItem;
    waybackItemsToSave: WaybackItem[];
    /**
     * If ture, the remove button for each wayback item and "clear all" button will be disabled, this happens when it is in the process of saving a webmap or when the webmap is saved.
     */
    disableRemoveAction: boolean;
    setActiveWaybackItemOnClick: (releaseNum: number) => void;
    clearAllSelectedItemsOnClick: () => void;
    removeWaybackItemOnClick: (releaseNum: number) => void;
};

export const WebmapLayersList: FC<Props> = ({
    activeWaybackItem,
    waybackItemsToSave,
    disableRemoveAction,
    setActiveWaybackItemOnClick,
    clearAllSelectedItemsOnClick,
    removeWaybackItemOnClick,
}) => {
    const { t } = useTranslation();

    if (!waybackItemsToSave || waybackItemsToSave.length === 0) {
        return null;
    }

    return (
        <div className="" data-testid="webmap-layers-list">
            <div className="flex items-center justify-between mb-1">
                <span className="text-white font-light text-sm">
                    {t('selected_layers')}
                </span>

                {!disableRemoveAction && (
                    <calcite-button
                        onClick={clearAllSelectedItemsOnClick}
                        appearance="transparent"
                        kind="neutral"
                        scale="s"
                    >
                        {t('clear_all')}
                    </calcite-button>
                )}
            </div>

            {waybackItemsToSave.map((item) => (
                <div
                    key={item.releaseNum}
                    className={classNames(
                        'flex items-center justify-between bg-white bg-opacity-10 mb-2 px-2 py-1 border-l-4',
                        {
                            'border-white':
                                item.releaseNum ===
                                activeWaybackItem?.releaseNum,
                            'border-transparent':
                                item.releaseNum !==
                                activeWaybackItem?.releaseNum,
                        }
                    )}
                    data-testid={`webmap-layer-item-${item.releaseNum}`}
                >
                    <button
                        onClick={setActiveWaybackItemOnClick.bind(
                            null,
                            item.releaseNum
                        )}
                    >
                        <span className="text-sm ml-1">
                            {item.releaseDateLabel || 'Unknown'}
                        </span>
                    </button>

                    {!disableRemoveAction && (
                        <calcite-button
                            appearance="transparent"
                            kind="neutral"
                            scale="s"
                            iconStart="x"
                            label={t('remove_layer_from_webmap', {
                                releaseDate: item.releaseDateLabel,
                            })}
                            onClick={removeWaybackItemOnClick.bind(
                                null,
                                item.releaseNum
                            )}
                            data-testid={`remove-webmap-layer-button-${item.releaseNum}`}
                        />
                    )}
                </div>
            ))}
        </div>
    );
};
