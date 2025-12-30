function createResult(error,data){
    const result={};
    if(data){
        result.status="success"
        result.data=data
    }else{
        result.status="error"
        // Ensure error is always a string, not an object
        if (error) {
            if (typeof error === 'string') {
                result.data = error;
            } else if (typeof error === 'object') {
                // Extract message from error object
                result.data = error.message || 
                             error.sqlMessage || 
                             error.error || 
                             (error.code ? `Database error: ${error.code}` : 'An error occurred');
            } else {
                result.data = String(error) || 'An error occurred';
            }
        } else {
            result.data = 'An error occurred';
        }
    }
    return result;
}

module.exports={createResult}