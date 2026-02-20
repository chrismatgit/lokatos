import { Button, CircularProgress } from '@mui/material';
import PropTypes from 'prop-types';

/**
 * A Button component that shows a loading state
 * Use this for any action that takes time (API calls, form submissions, etc.)
 * 
 * @example
 * const [loading, setLoading] = useState(false);
 * 
 * const handleClick = async () => {
 *   setLoading(true);
 *   try {
 *     await someAsyncAction();
 *   } finally {
 *     setLoading(false);
 *   }
 * };
 * 
 * <LoadingButton loading={loading} onClick={handleClick}>
 *   Save
 * </LoadingButton>
 */
const LoadingButton = ({
  loading = false,
  loadingText,
  children,
  disabled,
  startIcon,
  endIcon,
  onClick,
  ...props
}) => {
  const handleClick = async (e) => {
    if (loading || disabled) return;
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <Button
      {...props}
      disabled={disabled || loading}
      onClick={handleClick}
      startIcon={loading ? null : startIcon}
      endIcon={loading ? null : endIcon}
    >
      {loading ? (
        <>
          <CircularProgress
            size={props.size === 'small' ? 16 : 20}
            color="inherit"
            sx={{ mr: loadingText ? 1 : 0 }}
          />
          {loadingText || children}
        </>
      ) : (
        children
      )}
    </Button>
  );
};

LoadingButton.propTypes = {
  /** Whether the button is in a loading state */
  loading: PropTypes.bool,
  /** Text to show while loading (defaults to children) */
  loadingText: PropTypes.string,
  /** Button content */
  children: PropTypes.node.isRequired,
  /** Whether the button is disabled */
  disabled: PropTypes.bool,
  /** Icon to show at the start of the button */
  startIcon: PropTypes.node,
  /** Icon to show at the end of the button */
  endIcon: PropTypes.node,
  /** Click handler */
  onClick: PropTypes.func,
  /** Button size */
  size: PropTypes.oneOf(['small', 'medium', 'large']),
};

export default LoadingButton;
