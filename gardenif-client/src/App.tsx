import { useState } from 'react';
import './App.css';
import Dashboard from './Dashboard';
import SignInBox from './SignInBox';
import { EnumUiTypes } from './interfaces';
import { stringToKeyValuePair } from './utilities';
import SignUpBox from './SignUpBox';

console.log(document.cookie);
console.log(JSON.stringify(stringToKeyValuePair(document.cookie, ";", "="), null, 2));

function App() {
  const cookies = stringToKeyValuePair(document.cookie, ";", "=");
  const [ui, setUi] = useState(EnumUiTypes.UI_SIGNIN);

  switch(ui){
    case EnumUiTypes.UI_SIGNIN:
      return (
        <SignInBox setUi={setUi} />
      )
      break;
      case EnumUiTypes.UI_SIGNUP:
        return (
          <SignUpBox setUi={setUi}/>
        )
        break;
        default:
  }

  return (
    <>
    <h1>Gardenif</h1>
    </>
  )
}

export default App;
