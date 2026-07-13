export interface UserInterface {
    name: string,
    email: string,
    avatar: string
}

export interface UserContextType {
    user: UserInterface | null;
    setUser: React.Dispatch<React.SetStateAction<UserInterface|null>>;
}