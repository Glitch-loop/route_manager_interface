import ButtonWithNotification from "./ButtonWithNotificaion";

const Sidebar = () => {
  return (
    <aside
      className={`h-full w-full flex flex-col items-center 
            `}
    >
      <div className="my-2 w-11/12">
        <ButtonWithNotification
          label={"Menú principal"}
          notificationAlert={false}
          href={"/"}
        />
      </div>
      <div className="my-2  w-11/12">
        <ButtonWithNotification
          label={"Comisiones"}
          href={"/comissions"}
        />
      </div>
      <div className="my-2 w-11/12">
        <ButtonWithNotification label={"Auditoria"} />
      </div>
      <div className="my-2 w-11/12">
        <ButtonWithNotification label={"Operaciones de inventario"} />
      </div>
      <div className="my-2 w-11/12">
        <ButtonWithNotification
          label={"Consultar información"}
          href={"/consult_information"}
        />
      </div>
      <div className="my-2 w-11/12">
        <ButtonWithNotification
          label={"Administración de rutas"}
          href={"/route_administration"}
        />
      </div>
      <div className="my-2 w-11/12">
        <ButtonWithNotification
          label={"Administración de productos"}
          href={"/products"}
        />
      </div>
      <div className="my-2 w-11/12">
        <ButtonWithNotification
          label={"Administración de vendedores"}
          href={"/vendors"}
        />
      </div>
      <div className="my-2 w-11/12">
        <ButtonWithNotification
          label={"Analiticas"}
          href={"/analytics"}
        />
      </div>
    </aside>
  );
};

export default Sidebar;
