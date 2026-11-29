export class BaseController {
  constructor() {
    if (new.target === BaseController) {
      throw new TypeError('No se puede crear instancias de la base padre BaseController');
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

  created(res, data, message = 'Recurso creado de manera correcta') {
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