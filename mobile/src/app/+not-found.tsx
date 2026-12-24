import { Redirect } from 'expo-router';
/** An old or mistyped link opens the app rather than an error page. */
export default function NotFound() { return <Redirect href="/" />; }
