import type { ThemeConfig } from 'antd';

export const brandColors = {
  primary: '#f6df92',
  hover: '#efd277',
  active: '#e7c35e',
  onPrimary: '#2c2618',
  link: '#5f501d',
};

export const brandTheme = {
  token: {
    colorPrimary: brandColors.primary,
    colorPrimaryHover: brandColors.hover,
    colorPrimaryActive: brandColors.active,
    colorLink: brandColors.link,
    colorLinkHover: brandColors.onPrimary,
    colorLinkActive: brandColors.onPrimary,
  },
  components: {
    Button: { primaryColor: brandColors.onPrimary, primaryShadow: 'none' },
    Menu: { subMenuItemSelectedColor: '#827000' },
    Dropdown: {
      colorPrimary: brandColors.link,
      controlItemBgActive: '#fff6da',
      controlItemBgActiveHover: '#fff0c4',
    },
  },
} satisfies ThemeConfig;
