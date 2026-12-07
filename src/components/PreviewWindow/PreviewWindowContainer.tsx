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

import React, { useContext, useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '@store/configureStore';

import {
    previewWaybackItemSelector,
    releaseNum4AlternativePreviewWaybackItemSelector,
    setPreviewWaybackItem,
} from '@store/Wayback/reducer';
import { selectMapCenter, selectMapZoomLevel } from '@store/Map/reducer';

// import TilePreviewWindow from './index';
import PreviewWindow from './PreviewWindow';

import MapView from '@arcgis/core/views/MapView';
import { AppContext } from '@contexts/AppContextProvider';

type Props = {
    mapView?: MapView;
};

const PreviewWindowContainer: React.FC<Props> = ({ mapView }: Props) => {
    const { isMobile } = useContext(AppContext);

    const previewWaybackItem = useAppSelector(previewWaybackItemSelector);

    const releaseNum4AlternativePreviewWaybackItem = useAppSelector(
        releaseNum4AlternativePreviewWaybackItemSelector
    );

    const dispatch = useAppDispatch();

    const mapCenter = useAppSelector(selectMapCenter);

    const zoom = useAppSelector(selectMapZoomLevel);

    useEffect(() => {
        // reset the preview wayback item whenever the map center or zoom changes,
        // as the preview tile no longer matches the current map view
        dispatch(setPreviewWaybackItem(null));
    }, [mapCenter?.lat, mapCenter?.lon, zoom]);

    if (isMobile) {
        return null;
    }

    return (
        <PreviewWindow
            previewWaybackItem={previewWaybackItem}
            alternativeRNum4RreviewWaybackItem={
                releaseNum4AlternativePreviewWaybackItem
            }
            mapView={mapView}
        />
    );
};

export default PreviewWindowContainer;
