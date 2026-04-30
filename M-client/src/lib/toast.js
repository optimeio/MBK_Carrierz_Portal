import toast from 'react-hot-toast';

const DEFAULT_LOADING_LABEL = 'Please wait...';

export const notify = {
  success: (message, options = {}) => toast.success(message, options),
  error: (message, options = {}) => toast.error(message, options),
  warning: (message, options = {}) =>
    toast(message, {
      icon: '!',
      ...options,
    }),
  loading: (message = DEFAULT_LOADING_LABEL, options = {}) =>
    toast.loading(message, options),
  dismiss: (id) => toast.dismiss(id),
  promise: (promise, labels, options = {}) => toast.promise(promise, labels, options),
};

export default notify;

