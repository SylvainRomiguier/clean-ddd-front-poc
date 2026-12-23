export const ActionsMenu: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
    <div className="actionsMenuContainer">{children}</div>
);

export interface ActionProps {
    onClick: () => void;
    children?: React.ReactNode;
}
export const Action: React.FC<ActionProps> = ({ onClick, children }) => (
    <div className="action" onClick={onClick}>
        {children}
    </div>
);
