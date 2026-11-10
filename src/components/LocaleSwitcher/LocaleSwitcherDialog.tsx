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

import useOnClickOutside from '@hooks/useOnClickOutside';
import React, { FC, useEffect, useId } from 'react';
import { useTranslation } from 'react-i18next';

type Props = {
    /**
     * The currently selected language code
     */
    appLanguage: string;
    /**
     * The available locale data
     */
    data: {
        code: string;
        label: string;
    }[];
    appLanguageOnChange: (locale: string) => void;

    /**
     * Emits when the locale switcher is closed
     * @returns
     */
    onClose: () => void;
};

export const LocaleSwitcherDialog: FC<Props> = ({
    appLanguage,
    data,
    appLanguageOnChange,
    onClose,
}) => {
    const ref = React.useRef<HTMLDivElement>(null);

    const closeButtonRef = React.useRef<HTMLCalciteButtonElement>(null);

    // id of the heading, used as the accessible name of the dialog
    const titleId = useId();

    const { t } = useTranslation();

    useEffect(() => {
        // move focus into the dialog when it opens, so keyboard users don't have to
        // tab through the rest of the app to reach it
        const closeButton = closeButtonRef.current;

        if (!closeButton) {
            return;
        }

        // wait for the calcite component to be ready before setting focus
        closeButton.componentOnReady().then(() => {
            closeButton.setFocus();
        });
    }, []);

    const [selectedLocale, setSelectedLocale] =
        React.useState<string>(appLanguage);

    useOnClickOutside(ref, () => {
        // console.log('LocaleSwitcher clicked outside');
        onClose();
    });

    return (
        <div
            ref={ref}
            // non-modal dialog: it doesn't block the rest of the app, so no aria-modal
            role="dialog"
            aria-labelledby={titleId}
            className="w-72 background-theme-blue-diagonal-pattern text-white shadow-lg rounded-md py-2 px-3"
            data-testid="locale-switcher-dialog"
            style={{
                '--calcite-color-text-inverse': '#fff',
            }}
        >
            <div className="w-full p-1 flex items-center justify-between">
                <h4 id={titleId} className="text-sm">
                    {t('choose_language')}
                </h4>

                <calcite-button
                    ref={closeButtonRef}
                    data-testid="close-locale-switcher-dialog-button"
                    appearance="transparent"
                    kind="inverse"
                    iconStart="x"
                    // scale="s"
                    onClick={() => {
                        onClose();
                    }}
                    label={t('close')}
                ></calcite-button>
            </div>
            <calcite-select
                label={t('choose_language')}
                oncalciteSelectChange={(event) => {
                    const selected = event.target.selectedOption;
                    setSelectedLocale(selected.value);
                }}
                scale="s"
                value={selectedLocale}
                // value={selectedLocale}
            >
                {data.map((locale) => {
                    return (
                        <calcite-option
                            key={locale.code}
                            value={locale.code}
                            selected={selectedLocale === locale.code}
                        >
                            {locale.label}
                        </calcite-option>
                    );
                })}
            </calcite-select>

            <div className="mt-2 flex justify-end">
                <calcite-button
                    scale={'s'}
                    disabled={selectedLocale === appLanguage}
                    appearance="outline"
                    width="full"
                    kind="inverse"
                    label={t('switch_language')}
                    iconStart="language-translate"
                    onClick={() => {
                        appLanguageOnChange(selectedLocale);
                    }}
                >
                    {t('switch_language')}
                </calcite-button>

                {/* <div className="w-1/2">
                    <calcite-button
                        scale={'s'}
                        appearance="outline"
                        kind="inverse"
                        width="full"
                        label={t('cancel')}
                        onClick={() => {
                            onClose();
                        }}
                        iconStart='x'
                    >
                        {t('cancel')}
                    </calcite-button>
                </div> */}
            </div>
        </div>
    );
};
