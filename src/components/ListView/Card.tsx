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

import React, { FC, useContext, useId } from 'react';
import classnames from 'classnames';

import { IWaybackItem } from '@typings/index';
// import { getArcGISOnlinePortalUrl } from '@utils/Tier';
import { AppContext } from '@contexts/AppContextProvider';
import { useTranslation } from 'react-i18next';
import { ARCGIS_PROTAL_ROOT } from '@constants/index';

type Props = {
    data: IWaybackItem;
    isActive: boolean;
    isSelected: boolean;
    isHighlighted: boolean;
    /**
     * If true, the export button will be disabled and show tooltip to indicate the reason.
     * This happens when there is an ongoing export task for this release, and the user cannot start another export until the current one is finished.
     */
    shouldExportButtonBeDisabled: boolean;
    toggleSelect?: (releaseNum: number) => void;
    onClick?: (releaseNum: number) => void;
    downloadButtonOnClick: (releaseNum: number) => void;
    onMouseEnter?: (
        releaseNum: number,
        shouldShowPreviewItemTitle: boolean
    ) => void;
    onMouseOut?: () => void;
};

// interface IState {}

const ButtonWrapperClassnames = `relative h-full items-center px-2 cursor-pointer text-white`;

export const ListViewCard: FC<Props> = ({
    data,
    isActive,
    isSelected,
    isHighlighted,
    shouldExportButtonBeDisabled,
    // shouldDownloadButtonBeDisabled,
    // downloadButtonTooltipText,
    onClick,
    onMouseEnter,
    onMouseOut,
    toggleSelect,
    downloadButtonOnClick,
}) => {
    const { isMobile } = useContext(AppContext);

    const { t } = useTranslation();

    /**
     * id of the hidden element that explains why the export button is disabled
     */
    const exportDisabledReasonId = useId();

    const showControlButtons = isActive || isSelected;

    const labelForToggleAddToWebmapBtn = isSelected
        ? t('remove_release_from_webmap')
        : t('add_release_to_webmap');

    const openItem = () => {
        const itemId = data.itemID;

        // const agolHost = getArcGISOnlinePortalUrl();

        const itemUrl = `${ARCGIS_PROTAL_ROOT}/home/item.html?id=${itemId}`;

        window.open(itemUrl, '_blank');
    };

    return (
        <li
            className="py-1"
            onMouseEnter={onMouseEnter.bind(this, data.releaseNum, false)}
            onMouseLeave={onMouseOut}
            // give keyboard users the same preview behavior as hovering.
            // focus/blur bubble from the buttons inside the card, so ignore focus moving
            // between elements within the same card to avoid toggling the preview off and on
            onFocus={(e) => {
                if (e.currentTarget.contains(e.relatedTarget as Node)) {
                    return;
                }
                onMouseEnter(data.releaseNum, false);
            }}
            onBlur={(e) => {
                if (e.currentTarget.contains(e.relatedTarget as Node)) {
                    return;
                }
                onMouseOut?.();
            }}
            onKeyDown={(e) => {
                if (e.key === 'Escape') {
                    // dismiss the preview but keep focus where it is (WCAG 1.4.13)
                    onMouseOut?.();
                }
            }}
            // this "data-testid" and "data-release-num" attributes will be used by the script
            // that monitors the health of this app
            data-testid={`list-card-${data.releaseNum}`}
            data-release-num={data.releaseNum}
            data-release-date={data.releaseDateLabel}
            data-active={isActive}
        >
            <div
                className={classnames('list-card group', {
                    // 'is-active' indicates if is viewing this release on map
                    'is-active': isActive,
                    // 'is-highlighted' indicates if this release has local change
                    'is-highlighted': isHighlighted,
                    // 'is-selected' indicates if this release is being selected
                    'is-selected': isSelected,
                })}
            >
                <button
                    className="text-left flex-grow shrink-0 cursor-pointer "
                    onClick={onClick.bind(this, data.releaseNum)}
                    aria-label={t(`select_release`, {
                        releaseDate: data.releaseDateLabel,
                    })}
                    // the "is-active" style only shows visually which release is on the map,
                    // so expose it to screen readers as the current item in the list
                    aria-current={isActive ? 'true' : undefined}
                >
                    <span className="list-card-date ml-2 text-gray-400 hover:text-gray-300 hover:underline cursor-pointer">
                        {data.releaseDateLabel}
                    </span>
                </button>

                <button
                    className={classnames(ButtonWrapperClassnames, {
                        flex: showControlButtons,
                        // also reveal the buttons when any element in the card has keyboard focus,
                        // otherwise they stay display:none and can't be reached with Tab
                        'hidden group-hover:flex group-focus-within:flex':
                            !showControlButtons,
                    })}
                    onClick={openItem}
                    title={t('learn_more_about_release')}
                    aria-label={t('learn_more_about_release')}
                >
                    <calcite-icon icon="information" scale="m" />
                </button>

                {/* The download and save web map buttons should not be displayed in mobile view */}
                {isMobile === false && (
                    <>
                        <button
                            className={classnames(ButtonWrapperClassnames, {
                                flex: showControlButtons,
                                // also reveal the buttons when any element in the card has keyboard focus,
                                // otherwise they stay display:none and can't be reached with Tab
                                'hidden group-hover:flex group-focus-within:flex':
                                    !showControlButtons,
                                'cursor-default opacity-50':
                                    shouldExportButtonBeDisabled,
                            })}
                            // use aria-disabled instead of the disabled attribute so the button stays in the
                            // tab order, letting keyboard and screen reader users reach it and hear why it is disabled
                            aria-disabled={
                                shouldExportButtonBeDisabled || undefined
                            }
                            aria-describedby={
                                shouldExportButtonBeDisabled
                                    ? exportDisabledReasonId
                                    : undefined
                            }
                            onClick={() => {
                                // if (shouldDownloadButtonBeDisabled) {
                                //     return;
                                // }

                                if (shouldExportButtonBeDisabled) {
                                    // Show tooltip to indicate the reason why export button is disabled
                                    // We will use the "title" attribute of the button to show the tooltip, so no need to do anything here
                                    return;
                                }

                                downloadButtonOnClick(data.releaseNum);
                            }}
                            title={
                                shouldExportButtonBeDisabled
                                    ? t('export_tile_package_disabled_tooltip')
                                    : t('export_tile_package_tooltip')
                            }
                            aria-label={t('export_tile_package_tooltip')}
                        >
                            <calcite-icon icon="export" scale="m" />
                        </button>

                        {shouldExportButtonBeDisabled && (
                            // hidden from view, but still read out through aria-describedby of the export button
                            <span id={exportDisabledReasonId} hidden>
                                {t('export_tile_package_disabled_tooltip')}
                            </span>
                        )}

                        <button
                            className={classnames(ButtonWrapperClassnames, {
                                flex: showControlButtons,
                                // also reveal the buttons when any element in the card has keyboard focus,
                                // otherwise they stay display:none and can't be reached with Tab
                                'hidden group-hover:flex group-focus-within:flex':
                                    !showControlButtons,
                                'bg-white bg-opacity-20': isSelected,
                            })}
                            onClick={toggleSelect.bind(this, data.releaseNum)}
                            title={labelForToggleAddToWebmapBtn}
                            // keep the label constant, aria-pressed already conveys whether
                            // the release is added, so a changing label would announce the state twice
                            aria-label={t('add_release_to_webmap')}
                            aria-pressed={isSelected}
                            data-testid={`toggle-add-to-webmap-button-${data.releaseNum}`}
                            data-is-selected={isSelected}
                        >
                            <calcite-icon icon="arcgis-online" scale="m" />
                        </button>
                    </>
                )}
            </div>
        </li>
    );
};
