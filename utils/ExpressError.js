class ExpressError extends Error{
    constructor(statusCode=500, message="something went wrong!"){
        super(message);
        this.statusCode = statusCode;
        this.message = message;
    } 
}

module.exports = ExpressError;