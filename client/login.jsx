console.log('login.jsx loaded');
import * as helper from './helper.js';
const React = require('react');
const {createRoot} = require('react-dom/client');

//Handles login form posting
const handleLogin = (e) => {
  e.preventDefault();
  helper.hideError();

  const username = e.target.querySelector('#user').value;
  const pass = e.target.querySelector('#pass').value;
  if(!username || !pass) {
    helper.handleError('Username or password is empty!');
    return false;
  }
  helper.sendPost(e.target.action, {username, pass});
  return false;
};

//Handles signup form posting
const handleSignup = (e) => {
  e.preventDefault();
  helper.hideError();

  const displayName = e.target.querySelector('#displayName').value;
  const username = e.target.querySelector('#user').value;
  const pass = e.target.querySelector('#pass').value;
  const pass2 = e.target.querySelector('#pass2').value;
  
  if(!displayName || !username || !pass || !pass2) {
    helper.handleError('All fields are required!');
    return false;
  }

  if(pass !== pass2){
    helper.handleError('Passwords do not match!');
    return false;
  }

  helper.sendPost(e.target.action, {displayName, username, pass, pass2});

  return false;
};

//React component for login form
const LoginWindow = (props) => {
    return (
        <form id="loginForm"
            name ="loginForm"
            onSubmit={handleLogin}
            action="/login"
            method="POST"
            className="mainForm"
        >
            <label htmlFor="username">Username: </label>
            <input id="user" type="text" name="username" placeholder="username"/>
            <label htmlFor="password">Password: </label>
            <input id="pass" type="password" name="pass" placeholder="password"/>
            <input className="formSubmit" type="submit" value="Sign in"/>
        </form>
    );
};

//React component for signup form
const SignupWindow = (props) => {
    return (
        <form id="signupForm"
            name="signupForm"
            onSubmit={handleSignup}
            action="/signup"
            method="POST"
            className="mainForm"
        >
            <label htmlFor="displayName">Display Name: </label>
            <input id="displayName" type="text" name="displayName" placeholder="display name"/>
            <label htmlFor="username">Username: </label>
            <input id="user" type="text" name="username" placeholder="username"/>
            <label htmlFor="pass">Password: </label>
            <input id="pass" type="password" name="pass" placeholder="password"/>
            <label htmlFor="pass2">Confirm Password: </label>
            <input id="pass2" type="password" name="pass2" placeholder="password"/>
            <input className="formSubmit" type="submit" value="Sign up"/>
        </form>
    );
};

//Initializes the login/signup page
const init = () => {
    console.log('init hit');
    const loginButton = document.getElementById('loginButton');
    const signupButton = document.getElementById('signupButton');

    const root = createRoot(document.getElementById('content'));

    loginButton.addEventListener('click', (e) => {
        e.preventDefault();
        root.render(<LoginWindow />);
        return false;
    });

    signupButton.addEventListener('click', (e) => {
        e.preventDefault();
        root.render(<SignupWindow />);
        return false;
    });

    root.render(<LoginWindow />);
};

window.onload = init;