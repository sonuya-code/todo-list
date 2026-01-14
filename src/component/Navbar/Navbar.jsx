import React from 'react';
import './Navbar.css'
import {Link} from 'react-router-dom';



const Navbar = ()=>{
    return(
        <nav className='navbar'>
            <div className='nav-container'>
                <Link to = '/' className='nav-logo'>
                TodoApp
                </Link>
                <div className='menu-icon'>
                    <span></span>
                    <span></span>
                    <span></span>
                </div>

                <ul className='nav-menu'>
                    <li className='nav-item'>
                        <Link to = '/' className='nav-links'>Home </Link>
                    </li>
                    <li className='nav-item'>
                        <Link to = '/todos' className='nav-links'>Todos</Link>
                    </li>
                    <li className='nav-item'>
                        <Link to = '/blogs' className='nav-links'>Blogs</Link>
                    </li>
                    <li className='nav-item'>
                        <Link to = '/SignUp' className='nav-links'> SignUp</Link>
                    </li>
                    <li className='nav-item'>
                        <Link to = '/signIn' className='nav-links'> SignIn</Link>
                    </li>
                </ul>
            </div>
        </nav>
    )
}
export default Navbar;