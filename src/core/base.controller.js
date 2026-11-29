export class BaseController {
  constructor() {
    if (new.target === BaseController) {
      throw new TypeError('Cannot construct BaseController instances directly');
    }
  }

  ok(res, data, message = 'Success') {
    return res.status(200).json({
      success: true,
      statusCode: 200,
      message,
      data
    });
  }

  created(res, data, message = 'Resource created successfully') {
    return res.status(201).json({
      success: true,
      statusCode: 201,
      message,
      data
    });
  }

  asyncHandler(action) {
    return (req, res, next) => {
      Promise.resolve(action(req, res, next)).catch(next);
    };
  }
}