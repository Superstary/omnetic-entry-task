import {Link, useLocation} from 'react-router';
import type {AuthSwitchLinkProps} from './types';

export const AuthSwitchLink = ({text, linkLabel, to}: AuthSwitchLinkProps) => {
  const location = useLocation();

  return (
    <p className="mt-4 text-center text-small text-secondary">
      {text}{' '}
      <Link to={to} state={location.state} className="font-alt text-brand hover:underline">
        {linkLabel}
      </Link>
    </p>
  );
};
