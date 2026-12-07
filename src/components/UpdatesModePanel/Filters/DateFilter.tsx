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

import React, { FC, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HeaderText } from './HeaderText';
import { RadioButtonData, RadioButtonGroup } from './RadioButtonGroup';
import { useAppDispatch, useAppSelector } from '@store/configureStore';
import {
    // updatesModeCustomDateRangeChanged,
    UpdatesModeDateFilter,
    updatesModeDateFilterChanged,
} from '@store/UpdatesMode/reducer';
import {
    // selectUpdatesModeCustomDateRange,
    selectUpdatesModeDate,
} from '@store/UpdatesMode/selectors';
// import {
//     CalciteInputDatePicker,
//     CalciteLabel,
// } from '@esri/calcite-components-react';

type DateFilterProps = {
    /**
     * If true, the filter will be disabled and not interactable.
     */
    disabled?: boolean;
};

export const DateFilter: FC<DateFilterProps> = ({ disabled }) => {
    const { t } = useTranslation();

    const dispatch = useAppDispatch();

    const updatesModeDateFilter = useAppSelector(selectUpdatesModeDate);

    const [selectedDateOption, setSelectedDateOption] =
        React.useState<UpdatesModeDateFilter | null>(updatesModeDateFilter);

    // /**
    //  * custom date range selected by the user via the date picker.
    //  *
    //  * This is an array of strings, where the first element is the start date and the second element is the end date.
    //  * The string in ISO format ("yyyy-mm-dd").
    //  *
    //  * @see https://developers.arcgis.com/calcite-design-system/components/input-date-picker/#api-reference-properties-value
    //  */
    // const [customDateRange, setCustomDateRange] = useState<
    //     [string, string] | null
    // >(['', '']);

    // /**
    //  * The allowed date range for the date picker.
    //  * This is set to one year ago from today to one year from today.
    //  */
    // const allowedDateRange: [string, string] = useMemo(() => {
    //     const today = new Date();
    //     const oneYearAgo = new Date();
    //     oneYearAgo.setFullYear(today.getFullYear() - 1);

    //     const oneYearFromNow = new Date();
    //     oneYearFromNow.setFullYear(today.getFullYear() + 1);

    //     return [
    //         oneYearAgo.toISOString().split('T')[0],
    //         oneYearFromNow.toISOString().split('T')[0],
    //     ];
    // }, []);

    const optionsForPublishedUpdates: RadioButtonData[] = useMemo(() => {
        const options: {
            value: UpdatesModeDateFilter;
            label: string;
            checked: boolean;
        }[] = [
            {
                value: 'last-week',
                label: t('within_last_week'),
                checked: false,
            },
            {
                value: 'last-month',
                label: t('within_last_month'),
                checked: false,
            },
            {
                value: 'last-3-months',
                label: t('within_last_3_months'),
                checked: false,
            },
            {
                value: 'last-6-months',
                label: t('within_last_6_months'),
                checked: false,
            },
            {
                value: 'last-year',
                label: t('within_last_year'),
                checked: false,
            },
            // {
            //     value: 'pending',
            //     label: t('pending'),
            //     checked: false,
            // },
        ];

        return options.map((option) => ({
            ...option,
            checked: option.value === selectedDateOption,
        }));
    }, [selectedDateOption]);

    const optionsForPendingUpdates: RadioButtonData[] = useMemo(() => {
        const options: {
            value: UpdatesModeDateFilter;
            label: string;
            checked: boolean;
        }[] = [
            {
                value: 'next-week',
                label: t('within_next_week'),
                checked: false,
            },
            {
                value: 'next-month',
                label: t('within_next_month'),
                checked: false,
            },
            {
                value: 'next-3-months',
                label: t('within_next_3_months'),
                checked: false,
            },
        ];

        return options.map((option) => ({
            ...option,
            checked: option.value === selectedDateOption,
        }));
    }, [selectedDateOption]);

    useEffect(() => {
        // if (selectedDateOption === 'custom') {
        //     if (
        //         !customDateRange ||
        //         customDateRange[0] === '' ||
        //         customDateRange[1] === ''
        //     ) {
        //         console.log('Custom date range is not selected');
        //         return;
        //     }

        //     console.log('Custom date range selected:', customDateRange);
        //     dispatch(updatesModeCustomDateRangeChanged(customDateRange));
        //     // return;
        // }

        dispatch(updatesModeDateFilterChanged(selectedDateOption));
    }, [selectedDateOption]);

    return (
        <div className="bg-custom-card-background p-2 mb-2 text-white">
            <div className="mb-2">
                <HeaderText
                    title={t('publication_status')}
                    tooltip={t('published_date_filter_tooltip')}
                />
            </div>

            <div>
                <div className="mb-2">
                    <h3 className="text-custom-theme-blue-light">
                        {t('published')}
                    </h3>
                </div>
                <RadioButtonGroup
                    name="date-filter"
                    label={t('published')}
                    data={optionsForPublishedUpdates}
                    disabled={disabled || false}
                    onClick={(value: string) => {
                        console.log(`Selected date filter: ${value}`);
                        // Handle the date selection change here

                        setSelectedDateOption(value as UpdatesModeDateFilter);

                        // dispatch(
                        //     updatesModeDateRangeChanged(
                        //         value as UpdatesModeDateFilter
                        //     )
                        // );
                    }}
                />
            </div>

            <div className="mt-2">
                <div className="mb-2">
                    <h3 className="text-custom-theme-blue-light">
                        {t('pending')}
                    </h3>
                </div>

                <RadioButtonGroup
                    name="date-filter-pending"
                    label={t('pending')}
                    data={optionsForPendingUpdates}
                    disabled={disabled || false}
                    onClick={(value: string) => {
                        console.log(`Selected date filter: ${value}`);
                        setSelectedDateOption(value as UpdatesModeDateFilter);
                    }}
                />
            </div>

            {/* {selectedDateOption === 'custom' && (
                <CalciteLabel>
                    <CalciteInputDatePicker
                        scale="s"
                        range
                        value={customDateRange}
                        min={allowedDateRange[0]} // Set the minimum date to today minus 1 year
                        max={allowedDateRange[1]} // Set the maximum date to today plus 1 year
                        overlayPositioning="fixed"
                        onCalciteInputDatePickerChange={(event) => {
                            const value: string[] =
                                (event.target.value as [string, string]) || [];
                            // console.log(value);
                            // Handle the date selection change here

                            setCustomDateRange(value as [string, string]);
                        }}
                    />
                </CalciteLabel>
            )} */}
        </div>
    );
};
