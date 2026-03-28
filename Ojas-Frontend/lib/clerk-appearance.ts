export const clerkAppearance = {
    variables: {
        colorBackground: 'var(--clerk-bg)',
        colorText: 'var(--clerk-text)',
        colorTextSecondary: 'var(--clerk-text-sec)',
        colorPrimary: 'var(--clerk-primary)',
        colorInputBackground: 'transparent',
        colorInputText: 'var(--clerk-text)',
        colorTextOnPrimaryBackground: 'white'
    },
    elements: {
        card: '!shadow-none !bg-[var(--clerk-bg)] !rounded-3xl overflow-hidden !text-[var(--clerk-text)]',
        cardBox:
            '!shadow-none !bg-[var(--clerk-bg)] !border-2 !border-solid !border-[var(--clerk-primary)] !rounded-[1.6rem] overflow-hidden p-0',
        rootBox: 'w-full m-0 !text-[var(--clerk-text)]',

        // Header
        headerTitle: '!text-[var(--clerk-primary)] !font-serif !text-2xl',
        headerSubtitle: '!text-[var(--clerk-text-sec)]',

        // Social Buttons
        socialButtonsBlockButton:
            'rounded-xl border border-[var(--clerk-border)] !bg-[var(--clerk-input-bg)] !text-[var(--clerk-text)] hover:!bg-[var(--clerk-hover)] h-12',
        socialButtonsBlockButtonText: '!text-[var(--clerk-text)] !font-semibold',
        socialButtonsProviderIcon: 'opacity-100',

        // Form Fields
        formFieldInput:
            'h-12 rounded-xl border border-[var(--clerk-border)] !bg-[var(--clerk-input-bg)] !text-[var(--clerk-text)] placeholder:!text-[var(--clerk-text-sec)] focus-visible:ring-2 focus-visible:ring-[var(--clerk-primary)]/40',
        formFieldLabel: '!text-[var(--clerk-text-sec)] !font-medium !mb-1.5',
        formButtonPrimary:
            'h-12 mt-2 rounded-full !shadow-lg bg-gradient-to-br from-[var(--clerk-primary)] to-[var(--theme-color)] !text-white hover:opacity-95 !font-semibold !text-lg transition-transform hover:scale-[1.02]',

        // Dividers
        dividerLine: '!bg-[var(--clerk-border)]',
        dividerText: '!text-[var(--clerk-divider-text)]',

        // Footer & Badges
        footer: '!bg-transparent p-6',
        footerAction: '!bg-transparent',
        footerActionText: '!text-[var(--clerk-text-sec)]',
        footerActionLink: '!text-[var(--clerk-primary)] font-semibold hover:underline',
        developmentBadge: '!hidden',
        watermark: '!hidden',

        // Profile & Popover Overrides
        userButtonPopoverCard: '!shadow-xl !bg-[var(--clerk-bg)] !border !border-[var(--clerk-border)]',
        userButtonPopoverFooter: '!hidden',
        userButtonPopoverActionButton: 'hover:!bg-[var(--clerk-hover)] !text-[var(--clerk-text)]',
        userButtonPopoverActionButtonText: '!text-[var(--clerk-text)] !font-medium',
        userButtonPopoverActionButtonIcon: '!text-[var(--clerk-text-sec)]',
        userPreviewMainIdentifier: '!text-[var(--clerk-text)] !font-semibold',
        userPreviewSecondaryIdentifier: '!text-[var(--clerk-text-sec)]',
        profileSectionTitle:
            '!text-[var(--clerk-primary)] !font-serif !border-b !border-[var(--clerk-border)] pb-2 mb-4',
        profileSectionPrimaryButton:
            '!h-10 !rounded-full !shadow-md bg-gradient-to-br from-[var(--clerk-primary)] to-[var(--theme-color)] !text-white hover:opacity-95 !font-semibold transition-transform hover:scale-[1.02] px-6 !border-0',
        navbar: '!bg-none !bg-[var(--clerk-nav-bg)] border-r border-[var(--clerk-border)]',
        navbarHeaderTitle: '!text-[var(--clerk-primary)] !font-serif !text-xl',
        navbarHeaderSubtitle: '!text-[var(--clerk-text-sec)]',

        // Profile Page specifics
        profileSectionTitleText: '!text-[var(--clerk-primary)] !font-serif',
        profileSectionContent: '!text-[var(--clerk-text)]',
        userProfileSectionPrimaryText: '!text-[var(--clerk-text)]',
        userProfileSectionSubtitle: '!text-[var(--clerk-text-sec)]',
        accountPage: '!text-[var(--clerk-text)]',
        providerIcon: '!text-[var(--clerk-text)]',
        breadcrumbsItem: '!text-[var(--clerk-text)]',
        breadcrumbsItemDivider: '!text-[var(--clerk-text-sec)]',
        accordionTriggerButton: '!text-[var(--clerk-text)]',
        badge: '!text-[var(--clerk-text)] !bg-[var(--clerk-border)]',
        navbarButton: '!text-[var(--clerk-text)] hover:!bg-[var(--clerk-hover)]/50',
        pageScrollBox: '!text-[var(--clerk-text)]',
        menuButton: '!text-[var(--clerk-text)]',
        menuItem: '!text-[var(--clerk-text)]',
        menuItemSubText: '!text-[var(--clerk-text-sec)]',
        tableRow: '!text-[var(--clerk-text)]',
        tableCell: '!text-[var(--clerk-text)]',
        tableHead: '!text-[var(--clerk-text-sec)]',
        activeDeviceIcon: '!text-[var(--clerk-primary)]',
        formattedPhoneNumber: '!text-[var(--clerk-text)]',
        organizationPreviewMainIdentifier: '!text-[var(--clerk-text)]',
        organizationPreviewSecondaryIdentifier: '!text-[var(--clerk-text-sec)]',
        sessionPreviewMainIdentifier: '!text-[var(--clerk-text)]',
        sessionPreviewSecondaryIdentifier: '!text-[var(--clerk-text-sec)]',
        connectedAccountName: '!text-[var(--clerk-text)]',
        connectedAccountLabel: '!text-[var(--clerk-text-sec)]',
        userPreviewTextContainer: '!text-[var(--clerk-text)]',
        profileSectionItemSubtitle: '!text-[var(--clerk-text-sec)]',
        profileSectionPrimaryText: '!text-[var(--clerk-text)] !font-semibold',

        // Misc
        formFieldInputShowPasswordButton: '!text-[var(--clerk-text-sec)]',
        main: 'gap-6',
        form: 'gap-5'
    }
}
