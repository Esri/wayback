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
import React, { FC, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { UserData } from './useUserData';

// Props for the AccountAvatar component
type Props = {
    /**
     * User data including thumbnail URL, full name, username, and organization name
     */
    userData: UserData;
    /**
     * Emits when the user clicks the sign-out button.
     * @returns Function to handle sign-out action (if applicable)
     */
    signOutOnClick: () => void;
    /**
     * Emits when the user clicks the avatar to toggle the profile card visibility.
     * @returns Function to toggle the profile card visibility
     */
    closeProfileCard: () => void;
};

export const ProfileCard: FC<Props> = ({
    userData,
    signOutOnClick,
    closeProfileCard,
}) => {
    const { t } = useTranslation();

    const { userName, userFullName, orgName, profileSettingsPageURL } =
        userData || {};

    const containerRef = React.useRef<HTMLDivElement>(null);

    const closeButtonRef = useRef<HTMLCalciteButtonElement>(null);

    useOnClickOutside(containerRef, () => {
        closeProfileCard();
    });

    useEffect(() => {
        // move focus into the profile card when it opens, so keyboard users don't have to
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

    return (
        <div
            ref={containerRef}
            // non-modal dialog: it doesn't block the rest of the app, so no aria-modal.
            // There is no visible heading to point to, so the name comes from aria-label
            role="dialog"
            aria-label={t('user_profile')}
            className="w-64 background-theme-blue-diagonal-pattern text-white shadow-lg rounded-md p-4"
            data-testid="user-profile-dialog"
        >
            <div
                className="absolute top-1 right-1 cursor-pointer"
                style={{
                    '--calcite-color-text-inverse': 'var(--default-text-color)',
                }}
            >
                <calcite-button
                    ref={closeButtonRef}
                    data-testid="close-profile-card-btn"
                    appearance="transparent"
                    kind="inverse"
                    iconStart="x"
                    scale="s"
                    onClick={() => {
                        closeProfileCard();
                    }}
                    label={t('close')}
                ></calcite-button>
            </div>

            <div className="flex mb-4">
                {/* <div className='shrink-0'>
                    <CalciteIcon icon="user" scale="s" className="mr-1" />
                </div> */}

                <div className="ml-1 break-words">
                    <div className="flex items-center text-sm font-medium ">
                        <a
                            href={profileSettingsPageURL}
                            target="_blank"
                            className="underline text-white"
                            rel="noreferrer"
                            data-testid="user-profile-name-link"
                        >
                            {userFullName || userName}
                        </a>
                    </div>

                    <p className="text-xs mb-1">
                        {orgName
                            ? t('user_of_org', {
                                  orgName: orgName,
                                  username: userName,
                              })
                            : t('user_of_public_account', {
                                  username: userName,
                              })}
                    </p>
                </div>
            </div>

            <calcite-button
                data-testid="sign-out-btn"
                appearance="outline"
                kind="inverse"
                iconStart="sign-out"
                scale="s"
                onClick={() => {
                    signOutOnClick();
                }}
                label={t('sign_out')}
            >
                <span>{t('sign_out')}</span>
            </calcite-button>
        </div>
    );
};
