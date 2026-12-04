"use client";

// Librareis
import { useEffect, useState } from "react";
import dayjs, { Dayjs } from "dayjs";

// Interfaces
import {
  IStore,
  IDayGeneralInformation,
  IDay,
  IRouteDay,
  IRoute,
  IUser,
  IRouteTransaction,
  IRouteTransactionOperation,
  IRouteTransactionOperationDescription,
  IInventoryOperation,
  IInventoryOperationDescription,
  IProductInventory,
  IProduct,
} from "@/interfaces/interfaces";

// Controllers
import { getStoresByDate } from "@/controllers/WorkDayController";
import { getAllVendors } from "@/controllers/VendorController";
import {
  getRouteTransactionsFromWorkDay,
  getRouteTransactionOperationsFromWorkDay,
  getRouteTransactionOperationDescriptionsFromWorkDay,
} from "@/controllers/RouteTransactionsController";
import {
  getInventoryOperationsOfWorkDay,
  getInventoryOperationDescriptionsOfWorkDay,
  getTotalInventoriesOfAllStoresByIdOperationType,
} from "@/controllers/InventoryController";

import { getAllConceptOfProducts } from "@/controllers/ProductController";

// Components
import DateRangePicker from "@/components/general/DateRangePicker";
import ButtonWithNotification from "@/components/general/ButtonWithNotificaion";
import TableSearchVisualization from "@/components/workday/TableSearchVisualizationWorkDay";
import SummarizeOfTheDay from "@/components/route_tranactions/SummarizeOfTheDay";
import SummarizeDayComission from "@/components/route_tranactions/SummarizeDayComission";
import SummarizeRouteTransacionsOfTheDay from "@/components/route_tranactions/SummarizeRouteTransacionsOfTheDay";
import { 
  Accordion, 
  AccordionDetails, 
  AccordionSummary,
  Autocomplete,
  Button,
  Collapse,
  TextField
} from "@mui/material";
import ActionStateCard from "@/shared/components/Cards/ActionStateCard/ActionStateCard";

// Utils
import { convertProductToProductInventoryInterface } from "@/utils/inventoryUtils";
import { getInformationOfStores } from "@/controllers/StoreController";
import TableInventoryOperationsVisualization from "@/components/inventory/TableInventoryOperationsVisualization";
import TableInventoryVisualization from "@/components/inventory/TableInventoryVisualization";
import { cast_string_to_timestamp_standard_format } from "@/utils/dateUtils";
import DAYS_OPERATIONS from "@/utils/dayOperations";
import { capitalizeFirstLetter, capitalizeFirstLetterOfEachWord } from "@/utils/generalUtils";
import TableOfComissionOfTheDay from "@/components/comissions/TableOfComissionOfTheDay";
import RangeDateSelection from "@/shared/components/RangeDateSelection/RangeDateSelection";

// Actions
import { listRouteTransactionsWithinDateRange } from "@/shared/actions/transactionActions";
import { RouteTransactionDTO } from "@/shared/dtos/RouteTransactionDTO";
import { UserDTO } from "@/shared/dtos/UserDTO";

// Hooks
import { useProducts } from "@/shared/hooks/products/useProducts";
import { processConsolidatedDayMatrixData, processConsolidatedInventoryDayMatrixData, ProcessedDayMatrixData } from "@/app/consult_information/reports/consolidated_day_matrix/consolidatedDayMatrixHelpers";
import DAY_OPERATIONS from "@/core/enums/DayOperations";
import { ConsolidatedDayMatrixPDFDocument } from "@/app/consult_information/reports/consolidated_day_matrix/ConsolidatedDayMatrixPDFDocument";
import { pdf } from "@react-pdf/renderer";
import { DayOperationDTO } from "@/shared/dtos/DayOperationDTO";
import { listDayOpertions, retrieveWorkDays } from "@/shared/actions/workShiftActions";
import { WorkDayInformationDTO } from "@/shared/dtos/WorkdayInformationDTO";
import { retrieveInventoryOperationsByIds } from "@/shared/actions/inventoryOperationActions";
import { InventoryOperationDTO } from "@/shared/dtos/InventoryOperationDTO";
import { useRoute } from "@/shared/hooks/routes/useRoute";
import { useCollapseComponents } from "@/shared/hooks/user-interface/useCollapseComponents";
import { consolidateWarehouseSupplyData, WarehouseSupplyMatrixData } from "@/app/consult_information/reports/warehouse_supply_matrix/consolidateWarehouseSupplyData";
import ShowHideIconButton from "@/shared/components/ShowHideIconButton/ShowHideIconButton";
import RouteExpandMenu from "@/shared/components/RoutesExpandMenu/RoutesExpandMenu";
import { useRouteLocation } from "@/shared/hooks/locations/useRouteLocation";
import useRouteExpandMenu from "@/shared/components/RoutesExpandMenu/hooks/useRouteExpandMenu";
import { useUsers } from "@/shared/hooks/users/useUsers";
import { getNameOfRouteDay } from "@/shared/utils/routes/utils";
import { getUserInformation } from "@/shared/utils/users/utils";
import { cast_string_to_date_hour_format } from "@/shared/utils/date/utils";

import { workDayStatusType } from "@/app/consult_information/types/types";
import AlertStatus from "@/app/consult_information/components/AlertStatus";


type sectionNameType = "search-section" | "side-info-section" | "main-section";



function getRouteName(idRoute: string, routes: IRoute[]): string {
  console.log(routes);
  console.log(idRoute);
  let routeName: string = "";
  const index: number = routes.findIndex((route) => {
    return route.id_route === idRoute;
  });

  if (index === -1) {
    routeName = "No especificado";
  } else {
    routeName = routes[index].route_name;
  }

  return routeName;
}

function getVendorName(idVendor: string, vendors: IUser[]): string {
  let vendorName: string = "";
  const index: number = vendors.findIndex((vendor) => {
    return vendor.id_vendor === idVendor;
  });

  if (index === -1) {
    vendorName = "No especificado";
  } else {
    vendorName = vendors[index].name;
  }

  return vendorName;
}

export default function Page() {
  // --Definitions--
  const iconWorkDayStateMap: Map<workDayStatusType, React.ReactNode> = new Map<workDayStatusType, React.ReactNode>([
    ["on-going", AlertStatus({alertType: "on-going"})],
    ["with-problems", AlertStatus({alertType: "with-problems"})],
  ]);

  // -- States --
  // Related to route transactions
  const [startDateSelected, setStartDateSelected] = useState<Dayjs | null>(null);
  const [endDateSelected, setEndDateSelected] = useState<Dayjs | null>(null);

  const [initialDate, setInitialDate] = useState<Dayjs | null>(null);
  const [finalDate, setFinalDate] = useState<Dayjs | null>(null);

  // States related to the workday
  const [workDays, setWorkDays] = useState<
    (IRoute & IDayGeneralInformation & IDay & IRouteDay)[]
  >([]);
  const [workday, setWorkday] = useState<
    (IRoute & IDayGeneralInformation & IDay & IRouteDay) | undefined
  >();
  const [vendors, setVendors] = useState<IUser[]>([]);
  const [selectedVendors, setSelectedVendors] = useState<UserDTO[]>([]);
  const [defaultWorkDays, setDefaultWorkDays] = useState<WorkDayInformationDTO[]>([]);
  const [loadingWorkDays, setLoadingWorkDays] = useState(true);
  const [workDaysError, setWorkDaysError] = useState<string | null>(null);
  // const [routes, setRoutes] = useState<IRoute[]>([]);

  // States related to stores
  // const [stores, setStores] = useState<IStore[]>([]);

  // States related to route transactions
  const [routeTransactions, setRouteTransactions] = useState<
    IRouteTransaction[] | undefined
  >(undefined);
  const [routeTransactionOperations, setRouteTransactionOperations] = useState<
    IRouteTransactionOperation[] | undefined
  >(undefined);
  const [
    routeTransactionOperationDescriptions,
    setRouteTransactionOperationDescriptions,
  ] = useState<IRouteTransactionOperationDescription[] | undefined>(undefined);

  // States related to product inventory
  const [inventoryOperations, setInventoryOperations] = useState<
    IInventoryOperation[] | undefined
  >(undefined);
  const [inventoryOperationDescriptions, setInventoryOperationDescriptions] =
    useState<IInventoryOperationDescription[] | undefined>(undefined);
  const [productsInventory, setProductsInventory] = useState<
    IProductInventory[] | undefined
  >(undefined);

  const [nameOfStores, setNameOfStores] = useState<string[] | undefined>(
    undefined,
  );
  const [productRepositionByStore, setProductRepositionByStore] = useState<
    IProductInventory[][] | undefined
  >(undefined);
  const [productSoldByStore, setProductSoldByStore] = useState<
    IProductInventory[][] | undefined
  >(undefined);
  const [productDevolutionByStore, setProductDevolutionByStore] = useState<
    IProductInventory[][] | undefined
  >(undefined);

  // --Hooks--
  const { productsMap, isLoading } = useProducts();
  const { routes, routesMap } = useRoute();
  const {stores, mapStores, mapRouteTransactionByStore, fetchRouteTransactions} = useRouteLocation();
  const { 
    handleSetCollpaseSection,
    handleGetCollapseSection
  } = useCollapseComponents<sectionNameType>({
    initialCollapseComponents: [
    ["search-section", true],
    ["side-info-section", true],
    ["main-section", true]
  ]});

  const {
    routeMenuAnchor,
    handleMenuAnchor,
    checkedRouteDays,
    handleUnselectItem,
    handleClickItem,
    getMenuAnchorState,
  } = useRouteExpandMenu({
    onNotifyParent: () => {}
  });

  const { users, usersMap } = useUsers();

  useEffect(() => {
    let isMounted = true;

    async function loadWorkDays() {
      try {
        const result = await retrieveWorkDays({ limit: 10 });
        if (isMounted) {
          setDefaultWorkDays(result);
        }
      } catch (error) {
        console.error("Error al obtener los días de trabajo:", error);
        if (isMounted) {
          setWorkDaysError("No se pudieron cargar los días de trabajo.");
        }
      } finally {
        if (isMounted) {
          setLoadingWorkDays(false);
        }
      }
    }

    loadWorkDays();
    return () => {
      isMounted = false;
    };
  }, []);

  // Handlers
  const handlerSearchWorkDays = async () => {
    if (initialDate === null) {
      return;
    }

    if (finalDate === null) {
      return;
    }

    setWorkDays(
      await getStoresByDate(
        initialDate.format("YYYY/MM/DD"),
        finalDate.add(1, "day").format("YYYY/MM/DD"),
      ),
    );
    setVendors(await getAllVendors());
    // setRoutes(await getAllRoutes());
  };

  const handlerSelectWorkDay = async (
    workDay: IRoute & IDayGeneralInformation & IDay & IRouteDay,
  ) => {
    // Getting information related to product inventory
    const products: IProduct[] = await getAllConceptOfProducts(false);
    setProductsInventory(convertProductToProductInventoryInterface(products));

    // Getting information related to transactions
    const routeTransactions: IRouteTransaction[] =
      await getRouteTransactionsFromWorkDay(workDay);
    const routeTransactionOperations: IRouteTransactionOperation[] =
      await getRouteTransactionOperationsFromWorkDay(routeTransactions);
    const routeTransactionOperationDescriptions: IRouteTransactionOperationDescription[] =
      await getRouteTransactionOperationDescriptionsFromWorkDay(
        routeTransactionOperations,
      );

    setWorkday(workDay);
    setRouteTransactions(routeTransactions);
    setRouteTransactionOperations(routeTransactionOperations);
    setRouteTransactionOperationDescriptions(
      routeTransactionOperationDescriptions,
    );

    // Getting information related to inventory operation
    const inventoryOperations: IInventoryOperation[] =
      await getInventoryOperationsOfWorkDay(workDay);
    const inventoryOperationDescriptions: IInventoryOperationDescription[] =
      await getInventoryOperationDescriptionsOfWorkDay(inventoryOperations);

    setInventoryOperations(inventoryOperations);
    setInventoryOperationDescriptions(inventoryOperationDescriptions);

    // Getting ingotmation related to stores
    const storesOfTheDay: Set<string> = new Set<string>();

    // Getting all the stores of the day
    routeTransactions.forEach((routeTransaction: IRouteTransaction) => {
      const { id_store } = routeTransaction;

      if (storesOfTheDay.has(id_store) === false) {
        storesOfTheDay.add(id_store);
      }
    });

    const informationOfStores: IStore[] = await getInformationOfStores(
      [...storesOfTheDay.entries()].map((item) => {
        return item[0];
      }),
    );

    // setStores(informationOfStores);

    // Setting up visuzalized by store and the type of operarion
    setNameOfStores(
      informationOfStores.map((currentStore) => {
        return currentStore.store_name;
      }),
    );

    // Reposition concept
    const responseInventoryByStoreAndDevolutionOperation: (IStore & {
      productInventory: IProductInventory[];
    })[] = await getTotalInventoriesOfAllStoresByIdOperationType(
      DAYS_OPERATIONS.product_devolution,
      informationOfStores,
      routeTransactions,
      routeTransactionOperations,
      routeTransactionOperationDescriptions,
    );
    setProductDevolutionByStore(
      responseInventoryByStoreAndDevolutionOperation.map((currentInventory) => {
        const { productInventory } = currentInventory;
        return productInventory;
      }),
    );

    // Reposition concept
    const responseInventoryByStoreAndRepositionOperation: (IStore & {
      productInventory: IProductInventory[];
    })[] = await getTotalInventoriesOfAllStoresByIdOperationType(
      DAYS_OPERATIONS.product_reposition,
      informationOfStores,
      routeTransactions,
      routeTransactionOperations,
      routeTransactionOperationDescriptions,
    );
    setProductRepositionByStore(
      responseInventoryByStoreAndRepositionOperation.map((currentInventory) => {
        const { productInventory } = currentInventory;
        return productInventory;
      }),
    );

    // Selling concept
    const responseInventoryByStoreAndSaleOperation: (IStore & {
      productInventory: IProductInventory[];
    })[] = await getTotalInventoriesOfAllStoresByIdOperationType(
      DAYS_OPERATIONS.sales,
      informationOfStores,
      routeTransactions,
      routeTransactionOperations,
      routeTransactionOperationDescriptions,
    );

    setProductSoldByStore(
      responseInventoryByStoreAndSaleOperation.map((currentInventory) => {
        const { productInventory } = currentInventory;
        return productInventory;
      }),
    );
  };

  // Generate consolidated report
  const handleDateRangeChange = (start: Dayjs | null, end: Dayjs | null) => {
    setStartDateSelected(start);
    setEndDateSelected(end);
  };

  const handleGenerateConsolidatedReport = async (report: "transactions"|"inventory_operations") => {
    let processedData:ProcessedDayMatrixData|undefined = undefined;

    if (startDateSelected !== null && endDateSelected !== null && !isLoading) { 
      if (report === "transactions") {
        const transactions: RouteTransactionDTO[] = await listRouteTransactionsWithinDateRange(
          startDateSelected.toDate(),
          endDateSelected.toDate(),
        );
        
        processedData = processConsolidatedDayMatrixData(
          transactions,
          productsMap,
          DAY_OPERATIONS.sales,
          startDateSelected.toDate(),
          endDateSelected.toDate()
        );
      } else {
        console.log("Inventory operation")
        const dayOperations: DayOperationDTO[] = await listDayOpertions({
          start_date_created_at: startDateSelected.toDate(),
          end_date_created_at: endDateSelected.toDate(),
          operation_type: [
            DAYS_OPERATIONS.end_shift_inventory,
          ]
        });
        console.log("end shift: ", DAYS_OPERATIONS.end_shift_inventory)
        console.log("dayOperations: ", dayOperations.length)
        const inventoryOpsToRetrieve: string[] = dayOperations
          .map((dayOp) => dayOp.id_inventory_operation)
          .filter((dayOp) => typeof dayOp === "string");
        
        console.log("IDs: ", inventoryOpsToRetrieve)
        const inventoryOperations: InventoryOperationDTO[] =  await retrieveInventoryOperationsByIds(inventoryOpsToRetrieve)
        console.log(inventoryOperations)
        processedData = processConsolidatedInventoryDayMatrixData(
          inventoryOperations,
          productsMap,
          "Inventario final de rutas (regreso)",
          startDateSelected.toDate(),
          endDateSelected.toDate()
        );

        console.log({
          opsCount: inventoryOperations.length,
          firstOpDescriptions: inventoryOperations[0]?.inventory_operation_descriptions,
          activeDatesCount: startDateSelected.toISOString() + " - " + endDateSelected.toISOString(),
        });
      }

      const blob = await pdf(<ConsolidatedDayMatrixPDFDocument data={processedData} />).toBlob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `Reporte_Consolidado_${processedData.operationTitle}_${processedData.dateRangeText}.pdf`;
      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    } else {
      console.log("There is a problem in the configurations.")
    }
  }

  // const handleGenerateSupplyConsolidatedReport = async () => {
  //   if (startDateSelected !== null && endDateSelected !== null && !isLoading) { 
  //     const transactions: RouteTransactionDTO[] = await listRouteTransactionsWithinDateRange(
  //       startDateSelected.toDate(),
  //       endDateSelected.toDate(),
  //     );
      
  //     const processedData:WarehouseSupplyMatrixData = consolidateWarehouseSupplyData(
  //       {
  //         transactions: transactions,
  //         productsMap: productsMap,
  //         routes: routes,
  //         date: startDateSelected.toDate(),
  //         bufferQty: 10
  //       }
        
        
  //       // DAY_OPERATIONS.sales,
  //     );

  //     const blob = await pdf(<ConsolidatedDayMatrixPDFDocument data={processedData} />).toBlob();
  //     const url = URL.createObjectURL(blob);

  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.download = `Reporte_Consolidado_${processedData.operationTitle}_${processedData.dateRangeText}.pdf`;
  //     document.body.appendChild(link);
  //     link.click();

  //     document.body.removeChild(link);
  //     URL.revokeObjectURL(url);

  //   } else {
  //     console.log("There is a problem in the configurations.")
  //   }
  // }

  // -- Handlers --
  const handleSelectVendor = (selectedUsers: UserDTO[]) => {
    console.log(selectedUsers)
    setSelectedVendors(selectedUsers)
  }
  return (
    <div className="w-full h-full overflow-hidden flex flex-row bg-system-secondary-background rounded-lg">
        <div className="relative flex max-2-[400px]">
          <Collapse in={ handleGetCollapseSection("search-section") } orientation="horizontal">
            <div className="flex flex-col h-full">
                <div className="w-full flex flex-col items-center justify-center p-4">
                  <RangeDateSelection/>
                  <Button variant="contained">Aceptar</Button>
                  <h3>Filtros</h3>
                  <div>
                    <Button 
                      onClick={(e) => handleMenuAnchor(e.currentTarget)}
                      variant="contained">
                        Seleccionar Rutas
                    </Button>
                    <RouteExpandMenu
                      routeList={routes}
                      anchorEl={routeMenuAnchor}
                      open={Boolean(routeMenuAnchor)}
                      mapStores={mapStores}
                      onClose={() => handleMenuAnchor(null)}
                      showDayCheckbox={true}
                      checkedDays={checkedRouteDays}
                      onCheckedDaysChange={handleClickItem}
                    />
                  </div>
                  <Autocomplete
                    multiple
                    className="w-64"
                    options={users}
                    value={selectedVendors}
                    onChange={(_, selected) => handleSelectVendor(selected)}
                    getOptionLabel={(vendor) => vendor.name}
                    getOptionKey={(vendor) => vendor.id_user}
                    isOptionEqualToValue={(option, value) => option.id_user === value.id_user}
                    renderInput={(params) => <TextField {...params} label="Vendedores" />}
                  />
                </div>
                <h3>Días de trabajo</h3>
                <div className="min-h-0 overflow-y-auto px-4" aria-busy={loadingWorkDays}>
                  {loadingWorkDays ? (
                    <p>Cargando días de trabajo...</p>
                  ) : workDaysError ? (
                    <p role="alert">{workDaysError}</p>
                  ) : defaultWorkDays.length === 0 ? (
                    <p>No hay días de trabajo disponibles.</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {defaultWorkDays.map((day) => {
                        const { start_date, finish_date, final_petty_cash } = day;
                        const startDate = dayjs(start_date);
                        const today = dayjs();
                        let currentStatus: workDayStatusType | undefined;

                        if (startDate.isSame(today, "day") && finish_date === null && final_petty_cash === null) {
                          currentStatus = "on-going";
                        } else if (startDate.isBefore(today, "day") && (finish_date === null || final_petty_cash === null)) {
                          currentStatus = "with-problems";
                        }
                        
                        return (      
                        <ActionStateCard<workDayStatusType>
                          key={day.id_work_day}
                          idItem={day.id_work_day}
                          cardName={capitalizeFirstLetterOfEachWord(getNameOfRouteDay(routes, day.id_route_day)) + " - " +  cast_string_to_date_hour_format(day.start_date)}
                          cardDetails={
                            capitalizeFirstLetterOfEachWord(getUserInformation(day.id_user, "name", usersMap)) + " - " + getUserInformation(day.id_user, "cellphone", usersMap)
                          }
                          onSelect={(idItem: string) => {}}
                          itemState={currentStatus}
                          iconStateMap={iconWorkDayStateMap}
                        />
                      )})}
                    </div>
                  )}
                </div>
            </div>
          </Collapse>
        <div className="absolute -right-10 top-1/4 -translate-y-1/2 z-10 bg-white rounded-full">
          <ShowHideIconButton 
            horizontalHidding={true}
            tooltipTitle={"Actualizar información de la tienda"}
            onChangeButtonState={(newState: boolean) => handleSetCollpaseSection("search-section", !newState) }
            leftDownInitialState={true}
            placement="right" />
        </div>
      </div>
      {/* <span className="text-style-h0 ml-3">Consulta de información</span>
      <RangeDateSelection
        initialDirection="before"
        initialSelectedRange="0week"
        onRangeChange={handleDateRangeChange}
      />
      <div>
        <ButtonWithNotification
          handlerPress={() => handleGenerateConsolidatedReport("transactions")}
          label="Generar reporte de transaciones consolidado"
        />
      </div>
      <div>
        <ButtonWithNotification
          handlerPress={() => handleGenerateConsolidatedReport("inventory_operations")}
          label="Generar reporte inventarios finales (regreso) consolidado"
        />
      </div> */}
      {/* <div>
        <ButtonWithNotification
          handlerPress={() => handleGenerateSupplyConsolidatedReport() }
          label="Generar reporte para surtir rutas"
        />
      </div> */}
      {/* Parameters to consult the days */}
      {/* <div className="w-full h-60 flex flex-row justify-start ml-3">
        <div className="flex flex-row basis-4/12 justify-start">
          <DateRangePicker
            defaultDay={dayjs()}
            initialDate={initialDate}
            finalDate={finalDate}
            setInitialDate={setInitialDate}
            setFinalDate={setFinalDate}
          />
          <div className="h-full flex flex-col items-center justify-center">
            <ButtonWithNotification
              handlerPress={handlerSearchWorkDays}
              label="Buscar"
            />
          </div>
        </div>
        <div className="flex flex-row basis-8/12 justify-center">
          {workDays.length > 0 && (
            <div className="w-11/12">
              <TableSearchVisualization
                workDays={workDays}
                vendors={vendors}
                routes={routes}
                maxHeight={275}
                onSelectWorkDay={handlerSelectWorkDay}
              />
            </div>
          )}
        </div>
      </div> */}

      {/* <div className="w-full h-full flex flex-col mt-24 overflow-y-hidden">
        {workday !== undefined && (
          <div className="flex flex-col ml-2">
            <span className="text-3xl font-bold">
              {capitalizeFirstLetter(getRouteName(workday.id_route, routes))}
            </span>
            <span className="text-2xl">
              Fecha:{" "}
              {cast_string_to_timestamp_standard_format(workday.start_date)}
            </span>
            <span className="text-xl">
              Vendedor: {getVendorName(workday.id_vendor, vendors)}
            </span>
            <span className="text-xl">id ruta: {workday.id_work_day}</span>
          </div>
        )}
        <div className="w-3/5 my-3 ml-3 flex flex-col overflow-x-auto">
          <div className="flex flex-row">
            {workday !== undefined &&
              routeTransactions !== undefined &&
              routeTransactionOperations !== undefined &&
              routeTransactionOperationDescriptions !== undefined && (
                <SummarizeOfTheDay
                  workday={workday}
                  routeTransactions={routeTransactions}
                  routeTransactionOperations={routeTransactionOperations}
                  routeTransactionOperationDescriptions={
                    routeTransactionOperationDescriptions
                  }
                />
              )}
            {workday !== undefined &&
              routeTransactions !== undefined &&
              routeTransactionOperations !== undefined &&
              routeTransactionOperationDescriptions !== undefined &&
              inventoryOperations !== undefined &&
              inventoryOperationDescriptions !== undefined &&
              productsInventory !== undefined && (
                <SummarizeDayComission
                  workday={workday}
                  inventory={productsInventory}
                  routeTransactions={routeTransactions}
                  routeTransactionOperations={routeTransactionOperations}
                  routeTransactionOperationDescriptions={
                    routeTransactionOperationDescriptions
                  }
                  inventoryOperations={inventoryOperations}
                  inventoryOperationDescriptions={
                    inventoryOperationDescriptions
                  }
                />
              )}
          </div>
          {productsInventory !== undefined &&
            routeTransactions !== undefined &&
            routeTransactionOperations !== undefined &&
            routeTransactionOperationDescriptions !== undefined && (
              <div className="w-full my-3">
                <Accordion className="">
                  <AccordionSummary>
                    <span className="text-xl font-bold ml-2">
                      Resumen de comision del día.
                    </span>
                  </AccordionSummary>
                  <AccordionDetails>
                    <TableOfComissionOfTheDay
                      inventory={productsInventory}
                      routeTransactionOfTheDay={routeTransactions}
                      routeTransactionOperationsOfTheDay={
                        routeTransactionOperations
                      }
                      routeTransactionOperationDescriptionsOfTheDay={
                        routeTransactionOperationDescriptions
                      }
                    />
                  </AccordionDetails>
                </Accordion>
              </div>
            )}
          {productsInventory !== undefined &&
            inventoryOperations !== undefined &&
            inventoryOperationDescriptions !== undefined &&
            routeTransactions !== undefined &&
            routeTransactionOperations !== undefined &&
            routeTransactionOperationDescriptions !== undefined && (
              <div className="w-full my-3">
                <Accordion className="">
                  <AccordionSummary>
                    <span className="text-xl font-bold ml-2">
                      Resumen de movimiento de inventario
                    </span>
                  </AccordionSummary>
                  <AccordionDetails>
                    <TableInventoryVisualization
                      inventory={productsInventory}
                      inventoryOperations={inventoryOperations}
                      inventoryOperationDescriptions={
                        inventoryOperationDescriptions
                      }
                      routeTransactions={routeTransactions}
                      routeTransactionOperations={routeTransactionOperations}
                      routeTransactionOperationDescriptions={
                        routeTransactionOperationDescriptions
                      }
                    />
                  </AccordionDetails>
                </Accordion>
              </div>
            )}
          {productsInventory !== undefined &&
            nameOfStores !== undefined &&
            productDevolutionByStore !== undefined && (
              <div className="w-full my-3">
                <Accordion className="">
                  <AccordionSummary>
                    <span className={`text-xl font-bold ml-2`}>
                      Merma de producto por tienda
                    </span>
                  </AccordionSummary>
                  <AccordionDetails>
                    <TableInventoryOperationsVisualization
                      inventory={productsInventory}
                      titleColumns={nameOfStores}
                      productInventories={productDevolutionByStore}
                      calculateTotal={true}
                    />
                  </AccordionDetails>
                </Accordion>
              </div>
            )}
          {productsInventory !== undefined &&
            nameOfStores !== undefined &&
            productRepositionByStore !== undefined && (
              <div className="w-full my-3">
                <Accordion>
                  <AccordionSummary>
                    <span className={`text-xl font-bold ml-2`}>
                      Reposición de producto por tienda
                    </span>
                  </AccordionSummary>
                  <AccordionDetails>
                    <TableInventoryOperationsVisualization
                      inventory={productsInventory}
                      titleColumns={nameOfStores}
                      productInventories={productRepositionByStore}
                      calculateTotal={true}
                    />
                  </AccordionDetails>
                </Accordion>
              </div>
            )}
          {productsInventory !== undefined &&
            nameOfStores !== undefined &&
            productSoldByStore !== undefined && (
              <div className="w-full my-3">
                <Accordion>
                  <AccordionSummary>
                    <span className={`text-xl font-bold ml-2`}>
                      Producto vendido por tienda
                    </span>
                  </AccordionSummary>
                  <AccordionDetails>
                    <TableInventoryOperationsVisualization
                      inventory={productsInventory}
                      titleColumns={nameOfStores}
                      productInventories={productSoldByStore}
                      calculateTotal={true}
                    />
                  </AccordionDetails>
                </Accordion>
              </div>
            )}
           {routeTransactions &&
            routeTransactionOperations &&
            routeTransactionOperationDescriptions &&
            productsInventory && (
              <div className="w-full">
                <span className="text-xl font-bold ml-2">
                  Resumen de ventas
                </span>
                <SummarizeRouteTransacionsOfTheDay
                  routeTransactionOfTheDay={routeTransactions}
                  routeTransactionOperationsOfTheDay={
                    routeTransactionOperations
                  }
                  routeTransactionOperationDescriptionsOfTheDay={
                    routeTransactionOperationDescriptions
                  }
                  productsInventory={productsInventory}
                  storesOfTheDay={stores}
                />
              </div>
            )}
        </div>
      </div> */}
    </div>
  );
}