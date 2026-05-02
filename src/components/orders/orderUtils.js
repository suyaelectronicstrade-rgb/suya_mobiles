import theme from '../../helpers/theme';

export const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'pending': return theme.colors.warning;
    case 'confirmed': return theme.colors.info;
    case 'processing': return theme.colors.primary;
    case 'shipped': return theme.colors.accent;
    case 'out for delivery': return theme.colors.success;
    case 'delivered': return theme.colors.success;
    case 'cancelled': return theme.colors.error;
    default: return theme.colors.placeholder;
  }
};

export const filterOrdersByTab = (orders, tab) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30));
  const ninetyDaysAgo = new Date(now.setDate(now.getDate() - 90));

  return orders.filter(order => {
    const orderDate = order.createdAt?.toDate();
    switch (tab) {
      case 'current':
        return ['pending', 'confirmed', 'processing'].includes(order.status?.toLowerCase());
      case 'recent':
        return orderDate >= thirtyDaysAgo;
      case 'past':
        return orderDate < thirtyDaysAgo && orderDate >= ninetyDaysAgo;
      default:
        return true;
    }
  });
};
