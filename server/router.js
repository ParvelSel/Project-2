const controllers = require('./controllers');
const mid = require('./middleware');
const router = (app) => {
    app.get('/getEntries', mid.requiresLogin, controllers.Acronym.getEntries);

    app.get('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
    app.post('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.login);

    app.post('/signup', mid.requiresSecure, mid.requiresLogout, controllers.Account.signup);

    app.get('/logout', mid.requiresLogin, controllers.Account.logout);

    app.get('/maker', mid.requiresLogin, controllers.Acronym.makerPage);
    app.post('/maker', mid.requiresLogin, controllers.Acronym.makeEntry);

    app.post('/rateEntry', mid.requiresLogin, controllers.Acronym.updateRating);

    app.post('/publishEntry', mid.requiresLogin, controllers.Acronym.publishEntry);
    
    app.get('/', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);

    app.post('/toggleCommunityMode', mid.requiresLogin, controllers.Account.toggleCommunityMode);
};

module.exports = router;