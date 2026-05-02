import { Dimensions, PixelRatio } from 'react-native';

// Use 'window' for consistent behavior across devices
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// More flexible base dimensions that work better across different device types
const BASE_WIDTH = 375; // iPhone 11 width
const BASE_HEIGHT = 812; // iPhone 11 height

// Calculate scaling factors
const scaleWidth = SCREEN_WIDTH / BASE_WIDTH;
const scaleHeight = SCREEN_HEIGHT / BASE_HEIGHT;

// Apply scaling limits to prevent extreme values
const MIN_SCALE = 0.8;
const MAX_SCALE = 1.4;

const getLimitedScale = (scale) => {
  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));
};

const limitedScaleWidth = getLimitedScale(scaleWidth);
const limitedScaleHeight = getLimitedScale(scaleHeight);

export const responsiveWidth = (size) => {
  return Math.round(PixelRatio.roundToNearestPixel(size * limitedScaleWidth));
};

export const responsiveHeight = (size) => {
  return Math.round(PixelRatio.roundToNearestPixel(size * limitedScaleHeight));
};

export const responsivePadding = (size) => {
  return responsiveWidth(size); // Use width scaling for padding
};

export const responsiveMargin = (size) => {
  return Math.round(PixelRatio.roundToNearestPixel(size * limitedScaleWidth));
};

export const responsiveRadius = (size) => {
  return Math.round(PixelRatio.roundToNearestPixel(size * limitedScaleWidth)); // For border radius
};

// Add a function to get current screen dimensions
export const getScreenDimensions = () => {
  return { width: SCREEN_WIDTH, height: SCREEN_HEIGHT };
};

// Add a function to check if device is tablet
export const isTablet = () => {
  const { width, height } = Dimensions.get('window');
  const aspectRatio = height / width;
  return aspectRatio <= 1.6;
};

// Add a function for tablet-specific scaling
export const responsiveTabletWidth = (size) => {
  if (isTablet()) {
    return Math.round(PixelRatio.roundToNearestPixel(size * limitedScaleWidth * 0.9));
  }
  return responsiveWidth(size);
};

export const responsiveTabletHeight = (size) => {
  if (isTablet()) {
    return Math.round(PixelRatio.roundToNearestPixel(size * limitedScaleHeight * 0.9));
  }
  return responsiveHeight(size);
};
