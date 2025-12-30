const errorHandler = (err, req, res, next) => {
    // If status code is 200 (default), set to 500
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
    res.status(statusCode);
  
    // Log error for debugging (server side)
    console.error(`[Error] ${err.message}`);
    if (process.env.NODE_ENV !== 'production') {
        console.error(err.stack);
    }

    res.json({
      error: err.message,
      // Only include stack in dev mode
      stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};
  
const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};
  
module.exports = { errorHandler, notFound };
