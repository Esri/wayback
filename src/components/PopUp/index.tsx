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

// import { loadModules } from 'esri-loader';
import './style.css';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { dateFns } from 'helper-toolkit-ts';

import {
    IWaybackMetadataQueryResult,
    IScreenPoint,
    // IWaybackItem,
} from '@typings/index';
import { Trans, useTranslation } from 'react-i18next';
import { format } from 'date-fns';

interface IProps {
    /**
     * if true, it is in process of querying metadata
     */
    isQueryingMetadata: boolean;
    metadata: IWaybackMetadataQueryResult;
    metadataAnchorScreenPoint: IScreenPoint;
    onClose: () => void;
}

const WIDTH = 360;
const POSITION_OFFSET = 22.5;

const PopUp: FC<IProps> = ({
    metadata,
    isQueryingMetadata,
    metadataAnchorScreenPoint,
    onClose,
}: IProps) => {
    const { t } = useTranslation();

    const closeButtonRef = useRef<HTMLCalciteButtonElement>(null);

    const {
        provider,
        source,
        resolution,
        accuracy,
        releaseDate,
        date,
        queryLocation,
    } = metadata || {};

    const formattedDate = useMemo(() => {
        if (!date) {
            return 'unknown';
        }

        const metadataDate = new Date(date);

        // const year = metadataDate.getFullYear();
        // const month = dateFns.getMonthName(metadataDate.getMonth(), true);
        // const day = metadataDate.getDate();

        // return `${month} ${day}, ${year}`;

        return format(metadataDate, 'yyyy-MM-dd');
    }, [date]);

    const formattedResolution = useMemo(() => {
        if (!resolution || isNaN(resolution)) {
            return 'unknown';
        }

        return `${resolution.toFixed(2)}`;
    }, [resolution]);

    const formattedAccuracy = useMemo(() => {
        if (!accuracy || isNaN(accuracy)) {
            return 'unknown';
        }

        return `${accuracy.toFixed(2)}`;
    }, [accuracy]);

    const containerStyle = useMemo(() => {
        if (!metadataAnchorScreenPoint) {
            return {};
        }

        return {
            position: 'absolute',
            top: metadataAnchorScreenPoint.y - POSITION_OFFSET,
            left: metadataAnchorScreenPoint.x - POSITION_OFFSET,
            width: WIDTH,
        } as React.CSSProperties;
    }, [metadataAnchorScreenPoint]);

    useEffect(() => {
        // the close button only exists once the metadata is loaded (not during the loading state),
        // so move focus to it whenever the popup content is shown for a new location.
        // This lets keyboard users dismiss the popup right away.
        if (!metadataAnchorScreenPoint || !metadata || isQueryingMetadata) {
            return;
        }

        const closeButton = closeButtonRef.current;

        if (!closeButton) {
            return;
        }

        // wait for the calcite component to be ready before setting focus
        closeButton.componentOnReady().then(() => {
            closeButton.setFocus();
        });
    }, [metadata, metadataAnchorScreenPoint, isQueryingMetadata]);

    const copyQueryLocation = () => {
        // const { queryLocation } = metadata;

        const text = `x: ${queryLocation.longitude.toFixed(
            5
        )} y:${queryLocation.latitude.toFixed(5)}`;
        navigator.clipboard.writeText(text);
    };

    if (!metadataAnchorScreenPoint) {
        return null;
    }

    if (!metadata && !isQueryingMetadata) {
        return null;
    }

    if (isQueryingMetadata) {
        return (
            <div className="popup-container" style={containerStyle}>
                <div className="reticle-wrap"></div>

                <div className="content-wrap text-white">
                    <calcite-loader
                        label={'loading'}
                        text={t('fetching_metadata')}
                        scale="s"
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="popup-container" style={containerStyle}>
            <div className="reticle-wrap"></div>

            <div
                className="content-wrap text-white"
                // this "data-testid" attribute will be used by the script that monitors the health of this app
                data-testid="popup-content"
            >
                <div className="close-btn text-white">
                    <calcite-button
                        ref={closeButtonRef}
                        appearance="transparent"
                        kind="neutral"
                        scale="s"
                        iconStart="x"
                        label={t('closed_metadata_popup')}
                        data-testid="popup-close-button"
                        onClick={onClose}
                    ></calcite-button>
                </div>

                <div className="text-wrap">
                    <p className="mb-2">
                        {
                            <Trans
                                i18nKey={
                                    date
                                        ? 'metadata_provider_source_with_acquisition_date'
                                        : 'metadata_provider_source'
                                }
                                values={{
                                    provider: provider || 'unknown provider',
                                    source: source || 'unknown source',
                                    formattedDate:
                                        formattedDate || 'unknown date',
                                    releaseDate:
                                        releaseDate || 'unknown release date',
                                }}
                                components={{ b: <b /> }}
                            />
                        }
                    </p>
                    <p className="mb-2">
                        <Trans
                            i18nKey="metadata_resolution"
                            values={{ resolution: formattedResolution }}
                            components={{ b: <b /> }}
                        />
                    </p>
                    <p className="mb-2">
                        <Trans
                            i18nKey="metadata_accuracy"
                            values={{ accuracy: formattedAccuracy }}
                            components={{ b: <b /> }}
                        />
                    </p>

                    <p>
                        <button
                            type="button"
                            className="cursor-pointer hover:underline text-left"
                            title={t('copy_coordinates')}
                            aria-label={`${t('copy_coordinates')}: x ${queryLocation.longitude.toFixed(4)}, y ${queryLocation.latitude.toFixed(4)}`}
                            onClick={copyQueryLocation}
                        >
                            x: {queryLocation.longitude.toFixed(4)}
                            {'  '}y: {queryLocation.latitude.toFixed(4)}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PopUp;
