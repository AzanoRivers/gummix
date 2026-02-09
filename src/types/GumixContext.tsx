interface UserData {
    userActiveHud?: boolean;
    // Agrega aquí otras propiedades de userData que uses
}

interface GumixContextType {
    theme: string;
    userData: UserData;
    setTheme: (theme: string) => void;
    setUserData: (data: UserData) => void;
}

export type { GumixContextType, UserData };