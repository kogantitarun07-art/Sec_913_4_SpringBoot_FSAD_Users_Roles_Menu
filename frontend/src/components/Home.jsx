import React, { useEffect, useMemo, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi, imgurl } from '../lib';
import ProgressBar from './ProgressBar';

const fallbackMenus = [
    { mid: 1, icon: "dashboard.png", menu: "Dashboard" },
    { mid: 2, icon: "mytask.png", menu: "My Task" },
    { mid: 3, icon: "taskmanager.png", menu: "Task Manager" },
    { mid: 4, icon: "usermanager.png", menu: "User Manager" },
    { mid: 5, icon: "myprofile.png", menu: "My Profile" }
];

const Home = () => {
    const isElanAdmin = localStorage.getItem("username") === "elan77@gmail.com";
    const [fullname, setFullname] = useState("");
    const [isProgress, setIsProgress] = useState("");
    const [menuList, setMenuList] = useState([]);
    const [selectedMenu, setSelectedMenu] = useState(isElanAdmin ? "Roles" : "Dashboard");
    const [roleName, setRoleName] = useState("");
    const [menuName, setMenuName] = useState("");
    const [selectedRole, setSelectedRole] = useState("");
    const [selectedMenuIds, setSelectedMenuIds] = useState([]);
    const [roles, setRoles] = useState([
        { role: 1, rolename: "User" },
        { role: 2, rolename: "Manager" },
        { role: 3, rolename: "Admin" }
    ]);
    const [allMenus, setAllMenus] = useState(fallbackMenus);
    const [users, setUsers] = useState([]);

    const visibleMenus = useMemo(() => {
        const list = menuList || [];
        if(!isElanAdmin || list.some((m) => m.menu === "Roles"))
            return list;

        return [...list, { mid: "roles", icon: "usermanager.png", menu: "Roles" }];
    }, [isElanAdmin, menuList]);

    function loadUinfo(res){
        setIsProgress(false);
        if(res.code != 200)
            return;
        setFullname(res.fullname);
        setMenuList(res.menulist || []);
    }

    async function requestApi(path, options = {}){
        const res = await fetch(apibaseurl + path, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                "Token": localStorage.getItem("token") || "",
                ...(options.headers || {})
            }
        });

        if(!res.ok)
            throw new Error("Request failed");

        const data = await res.json();
        if(data.code && data.code !== 200)
            throw new Error(data.message || "Request failed");

        return data;
    }

    async function loadRoleManagerData(jwtToken){
        try{
            const headers = { "Token": jwtToken };
            const [rolesResponse, menusResponse] = await Promise.all([
                fetch(apibaseurl + "/authservice/roles", { headers }),
                fetch(apibaseurl + "/authservice/menus", { headers })
            ]);

            if(rolesResponse.ok){
                const data = await rolesResponse.json();
                setRoles(data.roles || data);
            }

            if(menusResponse.ok){
                const data = await menusResponse.json();
                setAllMenus(data.menus || data);
            }
        }catch{
            setAllMenus(fallbackMenus);
        }
    }

    async function addRole(){
        const name = roleName.trim();
        if(!name)
            return;

        const nextRole = roles.length ? Math.max(...roles.map((r) => Number(r.role))) + 1 : 1;
        const roleData = { role: nextRole, rolename: name };

        try{
            await requestApi("/authservice/roles", {
                method: "POST",
                body: JSON.stringify(roleData)
            });
            setRoleName("");
            await loadRoleManagerData(localStorage.getItem("token") || "");
        }catch(err){
            console.error(err);
        }
    }

    async function addMenu(){
        const name = menuName.trim();
        if(!name)
            return;

        const nextMenu = allMenus.length ? Math.max(...allMenus.map((m) => Number(m.mid) || 0)) + 1 : 1;
        const menuData = { mid: nextMenu, icon: "dashboard.png", menu: name };

        try{
            await requestApi("/authservice/menus", {
                method: "POST",
                body: JSON.stringify(menuData)
            });
            setMenuName("");
            await loadRoleManagerData(localStorage.getItem("token") || "");
        }catch(err){
            console.error(err);
        }
    }

    async function saveRoleMapping(){
        if(!selectedRole || selectedMenuIds.length === 0)
            return;

        const mappingData = {
            role: Number(selectedRole),
            mids: selectedMenuIds.map((mid) => Number(mid))
        };

        try{
            await requestApi("/authservice/rolesmapping", {
                method: "POST",
                body: JSON.stringify(mappingData)
            });
        }catch(err){
            console.error(err);
        }
    }

    async function loadUsers(){
        try{
            const res = await requestApi("/authservice/users", {
                method: "GET"
            });
            if(res.code === 200){
                setUsers(res.users);
            }
        }catch(err){
            console.error(err);
        }
    }

    function toggleMenu(mid){
        setSelectedMenuIds((prev) => (
            prev.includes(mid) ? prev.filter((id) => id !== mid) : [...prev, mid]
        ));
    }

    function logout(){
        localStorage.clear();
        window.location.replace("/");
    }

    useEffect(()=>{
        const token = localStorage.getItem("token");
        if(!token)
            logout();
        else{
            callApi("GET", apibaseurl + "/authservice/uinfo", null, null, loadUinfo, token);
            setTimeout(() => loadRoleManagerData(token), 0);
        }
    }, []);

    useEffect(() => {
        if (selectedMenu === "User Manager") {
            loadUsers();
        }
    }, [selectedMenu]);

    function renderContent(){
        if(selectedMenu === "Roles")
            return (
                <div className='roles-workspace'>
                    <div className='role-header-card'>
                        <img src='/usermanager.png' alt='Role manager' />
                        <div>
                            <h3>Role & Menu Management</h3>
                            <p>Keep role assignments and menu access aligned with your organization. Use this page to add roles, create menus, and map permissions cleanly.</p>
                        </div>
                    </div>

                    <section className='role-panel compact-panel'>
                        <label>Roles</label>
                        <input value={roleName} onChange={(e) => setRoleName(e.target.value)} />
                        <button onClick={() => addRole()}>Add Role</button>
                    </section>

                    <section className='role-panel menu-panel'>
                        <label>Menu</label>
                        <input value={menuName} onChange={(e) => setMenuName(e.target.value)} />
                        <button onClick={() => addMenu()}>Add</button>
                    </section>

                    <section className='role-panel mapping-panel'>
                        <div className='mapping-control'>
                            <label>Map Menu with Roles</label>
                            <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
                                <option value="">Select Role</option>
                                {roles.map((role) => (
                                    <option key={role.role} value={role.role}>{role.rolename}</option>
                                ))}
                            </select>
                        </div>

                        <div className='mapping-list'>
                            {allMenus.map((menu) => (
                                <label className='mapping-item' key={menu.mid}>
                                    <input
                                        type='checkbox'
                                        checked={selectedMenuIds.includes(menu.mid)}
                                        onChange={() => toggleMenu(menu.mid)}
                                    />
                                    <span>{menu.menu}</span>
                                </label>
                            ))}
                        </div>

                        <button className='mapping-add' onClick={() => saveRoleMapping()}>Add</button>
                    </section>
                </div>
            );

        if(selectedMenu === "User Manager")
            return (
                <div className='user-manager'>
                    <h3>All Users</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Full Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Role</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td>{user.fullname}</td>
                                    <td>{user.email}</td>
                                    <td>{user.phone}</td>
                                    <td>{user.role}</td>
                                    <td>{user.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );

        return <div className='content-placeholder'>{selectedMenu}</div>;
    }

    return (
        <div className='home'>
            <div className='home-header'>
                <img src="/logo.png" alt='' />
                <div className='info'>
                    {fullname}
                    <img src="/shutdown.png" alt='' onClick={()=>logout()} />
                </div>
            </div>
            <div className='home-workspace'>
                <div className='home-menus'>
                    <ul>
                        {visibleMenus.map((m)=>(
                            <li className={selectedMenu === m.menu ? "active" : ""} key={m.mid} onClick={() => setSelectedMenu(m.menu)}>
                                <img src={imgurl + m.icon} alt='' />{m.menu}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className='home-content'>
                    <div className='content-title'>Content</div>
                    {renderContent()}
                </div>
            </div>
            <div className='home-footer'>Copyright @ 2026. All rights reserved.</div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Home;
