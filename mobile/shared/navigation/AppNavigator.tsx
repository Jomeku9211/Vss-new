import React from 'react';
import { User } from '../types';
import { SalesManagerNavigator } from './SalesManagerNavigator';
import { ProductionHeadNavigator } from './ProductionHeadNavigator';
import { ProductionInchargeNavigator } from './ProductionInchargeNavigator';
import { DispatchManagerNavigator } from './DispatchManagerNavigator';

interface AppNavigatorProps {
  user: User;
  onLogout: () => void;
}

export const AppNavigator: React.FC<AppNavigatorProps> = ({ user, onLogout }) => {
  const getRoleNavigator = (role: string) => {
    switch (role) {
      case 'sales_manager':
        return <SalesManagerNavigator onLogout={onLogout} />;
      case 'production_head':
        return <ProductionHeadNavigator onLogout={onLogout} />;
      case 'production_incharge':
        return <ProductionInchargeNavigator onLogout={onLogout} />;
      case 'dispatch_manager':
        return <DispatchManagerNavigator onLogout={onLogout} />;
      default:
        return <SalesManagerNavigator onLogout={onLogout} />;
    }
  };

  return getRoleNavigator(user.role);
};
