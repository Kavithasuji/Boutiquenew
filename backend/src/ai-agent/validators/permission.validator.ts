import { Injectable } from '@nestjs/common';

@Injectable()
export class PermissionValidator {
  validateToolAccess(toolName: string, userRole?: string): boolean {
    // For now, all tools are accessible to admin users
    // You can extend this with role-based permissions
    if (userRole === 'ADMIN') {
      return true;
    }

    // Define which tools are accessible to which roles
    const adminOnlyTools = [
      'Product',
      'Inventory',
      'Customer',
      'Order',
      'Category',
      'Dashboard',
    ];

    if (adminOnlyTools.includes(toolName)) {
      return userRole === 'ADMIN';
    }

    return true;
  }

  validateActionPermission(
    toolName: string,
    actionName: string,
    userRole?: string,
  ): boolean {
    // Check if user has access to the tool
    if (!this.validateToolAccess(toolName, userRole)) {
      return false;
    }

    // Define any action-specific permissions
    const destructiveActions = ['deleteProducts', 'updatePrice'];

    if (destructiveActions.includes(actionName) && userRole !== 'ADMIN') {
      return false;
    }

    return true;
  }
}
