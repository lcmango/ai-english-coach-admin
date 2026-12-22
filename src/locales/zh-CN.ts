import applications from './zh-CN/applications';
import bookings from './zh-CN/bookings';
import network from './zh-CN/network';
import payments from './zh-CN/payments';
import students from './zh-CN/students';
import tutors from './zh-CN/tutors';

export default {
  'navBar.lang': '语言',
  'menu.login': '登录',
  'menu.logout': '退出登录',
  'app.auth.unavailable': '无法验证登录状态，请刷新页面重试。',
  'app.auth.logoutError': '退出失败，请重试',
  'app.auth.loginError': '登录失败，请稍后重试',
  'app.auth.loginError.401': '用户名或密码错误',
  'app.auth.loginError.403': '账号没有后台权限，或登录请求未通过校验',
  'app.auth.loginError.422': '请输入有效的用户名和密码',
  'app.auth.loginError.429': '登录尝试过于频繁，请稍后重试',
  'pages.login.username.placeholder': '用户名',
  'pages.login.username.required': '用户名是必填项！',
  'pages.login.password.placeholder': '密码',
  'pages.login.password.required': '密码是必填项！',
  'pages.404.subTitle': '抱歉，您访问的页面不存在。',
  'pages.404.buttonText': '返回首页',
  ...network,
  ...payments,
  ...students,
  ...bookings,
  ...tutors,
  ...applications,
};
