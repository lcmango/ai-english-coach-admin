import type { ProLayoutProps } from '@ant-design/pro-components';
import { brandColors } from './theme';

/**
 * @name
 */
const Settings = {
  navTheme: 'light',
  colorPrimary: brandColors.primary,
  layout: 'mix',
  contentWidth: 'Fluid',
  fixedHeader: false,
  fixSiderbar: true,
  colorWeak: false,
  title: 'Popcorn',
  logo: '/popcorn-logo.png',
  iconfontUrl: '',
  token: {
    // 参见ts声明，demo 见文档，通过token 修改样式
    //https://procomponents.ant.design/components/layout#%E9%80%9A%E8%BF%87-token-%E4%BF%AE%E6%94%B9%E6%A0%B7%E5%BC%8F
  },
} satisfies ProLayoutProps;

export default Settings;
