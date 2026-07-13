import { UserContext } from "@/contexts";
import type { UserInterface } from "@/types/UserTypes";
import { useState } from "react";

export function UserProvider({children,}:{ children: React.ReactNode;}){
    const [user, setUser] = useState<UserInterface|null>(null);

    return(
        <UserContext.Provider value={{user, setUser}}>
        {children}
        </UserContext.Provider>
    )
}