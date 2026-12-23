import "./ListOfCards.css";

export const ListOfCards: React.FC<{ children?: React.ReactNode }> = ({
    children
}) => {
    return (
        <div className="list">
            {children}
        </div>
    );
};
