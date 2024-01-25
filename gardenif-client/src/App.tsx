import './App.css';
import SignInBox from './SignInBox';
import { stringToKeyValuePair } from './utilities';

console.log(document.cookie);
console.log(JSON.stringify(stringToKeyValuePair(document.cookie, ";", "="), null, 2));

function App() {
  return (
    <>
      <h1>Welcome to Gardenif</h1>
      <SignInBox></SignInBox>
    </>
  );
}

export default App;
