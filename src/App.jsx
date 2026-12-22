import Times from './components/Times'
import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
     <Times/>

    </>
  )
}

export default App
