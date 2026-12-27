'use strict';

/**
 * quickfn — short helpers for strings, arrays, objects, numbers, dates and encoding.
 * Groups can also be imported on their own: quickfn/string, quickfn/array,
 * quickfn/value, quickfn/date, quickfn/encode.
 */
module.exports = {
  ...require('./string'),
  ...require('./array'),
  ...require('./value'),
  ...require('./date'),
  ...require('./encode'),
};
