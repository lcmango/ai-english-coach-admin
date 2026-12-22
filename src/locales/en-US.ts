import applications from './en-US/applications';
import bookings from './en-US/bookings';
import network from './en-US/network';
import payments from './en-US/payments';
import students from './en-US/students';
import tutors from './en-US/tutors';

export default {
  'navBar.lang': 'Languages',
  'menu.login': 'Sign in',
  'menu.logout': 'Sign out',
  'app.auth.unavailable':
    'Could not verify your session. Please reload the page.',
  'app.auth.logoutError': 'Could not sign out. Please try again.',
  'app.auth.loginError': 'Could not sign in. Please try again.',
  'app.auth.loginError.401': 'Incorrect username or password',
  'app.auth.loginError.403':
    'This account cannot access the admin console, or the request could not be verified.',
  'app.auth.loginError.422': 'Enter a valid username and password.',
  'app.auth.loginError.429':
    'Too many sign-in attempts. Please try again later.',
  'pages.login.username.placeholder': 'Username',
  'pages.login.username.required': 'Please input your username!',
  'pages.login.password.placeholder': 'Password',
  'pages.login.password.required': 'Please input your password!',
  'pages.404.subTitle': 'Sorry, the page you visited does not exist.',
  'pages.404.buttonText': 'Back Home',
  ...network,
  ...payments,
  ...students,
  ...bookings,
  ...tutors,
  ...applications,
};
