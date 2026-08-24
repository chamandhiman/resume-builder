import React from 'react';

interface Props {
  children: React.ReactNode;
  className?: string;
}

const AppPageShell: React.FC<Props> = ({ children, className = '' }) => {
  return (
    <div className={`app-page-shell ${className}`}>
      {children}
    </div>
  );
};

export default AppPageShell;
