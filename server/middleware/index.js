//Login status checker
const requiresLogin = (req, res, next) => {
    if(!req.session.account){
        return res.redirect('/');
    }
    return next();
};

//Logout status checker
const requiresLogout = (req, res, next) => {
    if(req.session.account){
        return res.redirect('/maker');
    }
    return next();
};

//Secure connection checker
const requiresSecure = (req, res, next) => {
    if(req.headers['x-forwarded-proto'] !== 'https'){
        return res.redirect(`https://${req.hostname}${req.url}`);
    }
    return next();
};

//Bypass secure connection checker
const bypassSecure = (req, res, next) => {
    return next();
};

module.exports.requiresLogin = requiresLogin;
module.exports.requiresLogout = requiresLogout;

if(process.env.NODE_ENV === 'production'){
    module.exports.requiresSecure = requiresSecure;
}else{
    module.exports.requiresSecure = bypassSecure;
}