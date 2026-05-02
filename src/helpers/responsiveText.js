import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BASE_WIDTH = 375;

// Calculate scaling factor
const scale = SCREEN_WIDTH / BASE_WIDTH;

// Apply scaling limits to prevent extreme values
const MIN_SCALE = 0.8;
const MAX_SCALE = 1.4;

const getLimitedScale = (scale) => {
  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));
};

const limitedScale = getLimitedScale(scale);

export const responsiveText = (size) => {
  return Math.round(PixelRatio.roundToNearestPixel(size * limitedScale));
};

// Add a function for tablet-specific text scaling
export const responsiveTabletText = (size) => {
  const { width, height } = Dimensions.get('window');
  const aspectRatio = height / width;
  const isTablet = aspectRatio <= 1.6;
  
  if (isTablet) {
    return Math.round(PixelRatio.roundToNearestPixel(size * limitedScale * 0.9));
  }
  return responsiveText(size);
};
