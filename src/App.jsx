//import { useState } from 'react'
//import reactLogo from './assets/react.svg'
//import viteLogo from '/vite.svg'
import './App.css'
import Navbar from './component/Navbar/Navbar.jsx'
import ErrorTest from './component/ErrorTest/ErrorTest.jsx'
import Home from './pages/Home/Home.jsx'
import Todo from './pages/Todo/Todo.jsx'
import Blog from './pages/Blog/Blog.jsx'
import Bolg from './pages/Blog/Blogpost.jsx'
import SignUp from './pages/SignUp/SignUp.jsx'
import SignIn from './pages/SignIn/SignIn.jsx'

import {Router, Routes, Route} from 'react-router-dom'
function App() {

  return (
    <>
      <Navbar />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/todos' element={<Todo />} />
        <Route path='/blogs' element={<Blog />} />
        <Route path='/blogs/:slug' element={<Bolg />} />
        <Route path='/SignUp' element={<SignUp />} />
        <Route path='/signIn' element={<SignIn />} />
      </Routes>
      <ErrorTest />
  </>
  )
}

export default App
