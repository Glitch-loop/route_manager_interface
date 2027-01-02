"use client";

// Libraries
import { pdf } from "@react-pdf/renderer";
import { toast } from "react-toastify";
import dayjs, { Dayjs } from "dayjs";
import { ChangeEvent, useEffect, useRef, useState } from "react";

// Constants
import { DAY_OPERATIONS_ENUM } from "@/shared/enums/dayOperationsEnum";
import { TRANSACTION_STATUS_ENUM } from "@/shared/enums/routeStatusEnum";
import { DAY_OPERATIONS_COMPONENTS_ATTRIBUTES } from "@/shared/constants/DayOperationComponentsAttributes";

// Interfaces
import { IMapMarker } from "@/shared/components/MarkerMap/interfaces/interfaces";
import {
  IRoute,
  IRouteTransaction,
  IRouteTransactionOperation,
  IRouteTransactionOperationDescription,
  IInventoryOperationDescription,
  IProductInventory,
} from "@/shared/interfaces/legacyInterfaces";

// DTOs
import { UserDTO } from "@/shared/dtos/UserDTO";
import { LocationDTO } from "@/shared/dtos/LocationDTO";
import { DayOperationDTO } from "@/shared/dtos/DayOperationDTO";
import { RouteTransactionDTO } from "@/shared/dtos/RouteTransactionDTO";
import { InventoryOperationDTO } from "@/shared/dtos/InventoryOperationDTO";
import { WorkDayInformationDTO } from "@/shared/dtos/WorkdayInformationDTO";

// Types
import { workDayStatusType } from "@/app/consult_information/types/types";
import { ProcessedDayMatrixData } from "@/app/consult_information/reports/consolidated_day_matrix/consolidatedDayMatrixHelpers";
import { WarehouseSupplyMatrixData } from "@/app/consult_information/reports/warehouse_supply_matrix/consolidateWarehouseSupplyData";

// Actions
import { listDayOpertions, retrieveWorkDays } from "@/shared/actions/workShiftActions";
import { retrieveInventoryOperationsByIds } from "@/shared/actions/inventoryOperationActions";
import { listRouteTransactionsWithinDateRange } from "@/shared/actions/transactionActions";

// Hooks
import { useRoute } from "@/shared/hooks/routes/useRoute";
import { useUsers } from "@/shared/hooks/users/useUsers";
import { useProducts } from "@/shared/hooks/products/useProducts";
import useReplicate from "@/shared/hooks/replication/useReplicate";
import useGenericMarker from "@/shared/hooks/markers/useGenericMarker";
import useTransactions from "@/shared/hooks/transactions/useTransactions";
import { useRouteLocation } from "@/shared/hooks/locations/useRouteLocation";
import useRouteExpandMenu from "@/shared/components/RoutesExpandMenu/hooks/useRouteExpandMenu";
import { useCollapseComponents } from "@/shared/hooks/user-interface/useCollapseComponents";
import { useInventoryOperations } from "@/shared/hooks/inventory-operations/useInventoryOperations";

// UI components
import { Autocomplete, Button, ButtonGroup, Collapse, Divider, TextField, ToggleButton, ToggleButtonGroup } from "@mui/material";
import WorkDaysReport from "@/app/consult_information/components/WorkDaysReport/WorkDaysReport";
import MarkerMap from "@/shared/components/MarkerMap/MarkerMap";
import AlertStatus from "@/app/consult_information/components/AlertStatus";
import CheckboxPicker from "@/shared/components/CheckboxPicker/CheckboxPicker";
import ActionStateCard from "@/shared/components/Cards/ActionStateCard/ActionStateCard";
import RouteExpandMenu from "@/shared/components/RoutesExpandMenu/RoutesExpandMenu";
import RangeDateSelection from "@/shared/components/RangeDateSelection/RangeDateSelection";
import ShowHideIconButton from "@/shared/components/ShowHideIconButton/ShowHideIconButton";
import ButtonWithNotification from "@/shared/components/Sidebar/ButtonWithNotificaion";
import WorkDayShiftSummarize from "@/app/consult_information/components/WorkDayShiftSummarize";
import MarkerClickComponent from "@/app/consult_information/components/MarkerClickComponent";
import TableInventoryVisualization from "@/shared/components/inventory/TableInventoryVisualization";
import { ConsolidatedDayMatrixPDFDocument } from "@/app/consult_information/reports/consolidated_day_matrix/ConsolidatedDayMatrixPDFDocument";
import SummarizeRouteTransacionsOfTheDay from "@/app/consult_information/components/SummarizeRouteTransactionsOfTheDay/SummarizeRouteTransacionsOfTheDay";
import TableProductDevolutionInventoryOperationVisualization from "@/shared/components/inventory/TableProductDevolutionInventoryOperationVisualization";

// Utils
import { getAddressOfStore } from "@/shared/utils/stores/utils";
import { getNameOfRouteDay } from "@/shared/utils/routes/utils";
import { getUserInformation } from "@/shared/utils/users/utils";
import {
  capitalizeFirstLetterOfEachWord,
  formatNumberAsAccountingCurrency,
} from "@/shared/utils/strings/utils";
import { consolidateWarehouseSupplyData } from "@/app/consult_information/reports/warehouse_supply_matrix/consolidateWarehouseSupplyData";
import { processConsolidatedDayMatrixData, processConsolidatedInventoryDayMatrixData } from "@/app/consult_information/reports/consolidated_day_matrix/consolidatedDayMatrixHelpers";
import { calculateTotalAmountOfTransactionDescriptionFromTransaction } from "@/shared/utils/transactions/utils";
import { cast_string_to_date_hour_format, differenceBetweenDatesInSeconds, differenceBetweenDatesWithFormat, getColorDependingOnTheDifferenceOfDates } from "@/shared/utils/date/utils";

type sectionNameType = "search-section" | "side-info-section" | "main-section";

const markerOperationTypes = [
  DAY_OPERATIONS_ENUM.route_transaction,
  DAY_OPERATIONS_ENUM.product_devolution_inventory,
  DAY_OPERATIONS_ENUM.start_shift_inventory,
  DAY_OPERATIONS_ENUM.end_shift_inventory,
  DAY_OPERATIONS_ENUM.restock_inventory,
  DAY_OPERATIONS_ENUM.prospect_registration,
  DAY_OPERATIONS_ENUM.new_client_confirmation,
  DAY_OPERATIONS_ENUM.attention_out_of_route,
  DAY_OPERATIONS_ENUM.route_client_attention,
  DAY_OPERATIONS_ENUM.attend_client_petition,
  DAY_OPERATIONS_ENUM.client_visited,
];


function getRouteName(idRoute: string, routes: IRoute[]): string {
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

export default function Page() {
  // --Definitions--
  const iconWorkDayStateMap: Map<workDayStatusType, React.ReactNode> = new Map<workDayStatusType, React.ReactNode>([
    ["on-going", AlertStatus({alertType: "on-going"})],
    ["with-problems", AlertStatus({alertType: "with-problems"})],
  ]);

  // -- States --
  const [perspective, setPerspective] = useState<"consult" | "report">("consult");
  const [hasOpenedReport, setHasOpenedReport] = useState(false);

  // Related to route transactions
  const [startDateSelected, setStartDateSelected] = useState<Dayjs | null>(null);
  const [endDateSelected, setEndDateSelected] = useState<Dayjs | null>(null);

  const [initialDate, setInitialDate] = useState<Dayjs | null>(null);
  const [finalDate, setFinalDate] = useState<Dayjs | null>(null);

  // States related to the workday
  const [workDay, setWorkDay] = useState<WorkDayInformationDTO|undefined>(undefined);
  const [dayOperationsList, setDayOperationsList] = useState<DayOperationDTO[]>([]);
  const [selectedMarkerTypes, setSelectedMarkerTypes] = useState<Set<string>>(
    () => new Set(markerOperationTypes)
  );
  const [selectedVendors, setSelectedVendors] = useState<UserDTO[]>([]);
  const [defaultWorkDays, setDefaultWorkDays] = useState<WorkDayInformationDTO[]>([]);
  const [loadingWorkDays, setLoadingWorkDays] = useState(true);
  const [workDaysError, setWorkDaysError] = useState<string | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<string | null>(null);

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

  // States related to actions
  const [workDayMenuSection, setWorkDayMenuSection] = useState<"workDayActions"|"workDayOperations">("workDayActions");
  const [workDayMainSection, setWorkDayMainSection] = useState<"workDayMap"|"workDayDetails">("workDayDetails");

  // -- Refs --
  const operationsPanelRef = useRef<HTMLDivElement | null>(null);
  const operationCardRefs = useRef(new Map<string, HTMLDivElement>());
  const pendingMarkerScroll = useRef<string | null>(null);
  const markerHighlightObserver = useRef<IntersectionObserver | null>(null);
  const markerHighlightAnimation = useRef<Animation | null>(null);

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
  const { transactionsMap, transactions, fetchTransactions } = useTransactions();
  const { markers, handleCreateMarker, handleDeleteMarker} = useGenericMarker();
  const {
    replicateWorkDayShift
  } = useReplicate();

  const {
    inventoryOperations,
    handleRetrieveAllInventoryOperationFromWorkDay,
    handleRetrieveInventoryOperationFromState 
  } = useInventoryOperations();

  const {
    products
  } = useProducts();

  const transactionTotals = transactions.reduce(
    (totals, transaction) => {
      if (transaction.id_work_day !== workDay?.id_work_day || transaction.state !== TRANSACTION_STATUS_ENUM.ACTIVE) {
        return totals;
      }

      return {
        sales: totals.sales + calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.sales, transaction),
        reposition: totals.reposition + calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.product_reposition, transaction),
        devolution: totals.devolution + calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.product_devolution, transaction),
      };
    },
    { sales: 0, reposition: 0, devolution: 0 }
  );
  const devolutionDifference = transactionTotals.reposition - transactionTotals.devolution;
  const cashTotal = transactionTotals.sales + devolutionDifference;

  // -- Effects --
  useEffect(() => {
    const observerRef = markerHighlightObserver;
    const animationRef = markerHighlightAnimation;
    return () => {
      observerRef.current?.disconnect();
      animationRef.current?.cancel();
    };
  }, []);

  useEffect(() => {
    const markerGroup = "day-operations";
    handleDeleteMarker(markerGroup, "id-group");

    dayOperationsList.forEach((operation) => {
      if (operation.id_work_day !== workDay?.id_work_day || !selectedMarkerTypes.has(operation.id_operation_type)) return;
      const { latitude, longitude, id_day_operation, id_operation_type, created_at, id_location, id_route_transaction } = operation;
      
      const { day_operation_name, day_operation_hex_color } = DAY_OPERATIONS_COMPONENTS_ATTRIBUTES[id_operation_type];
      
      if (!latitude?.trim() || !longitude?.trim()) return;

      const lat = Number(latitude);
      const lng = Number(longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
        console.warn("Coordenadas inválidas para la operación:", id_day_operation);
        return;
      }


      const transaction = id_route_transaction ? transactionsMap.get(id_route_transaction) : undefined;
      const locationId = id_location ?? transaction?.id_location;
      const location = locationId ? mapStores.get(locationId) : undefined;
      const sale = transaction
        ? `\nVenta: ${formatNumberAsAccountingCurrency(calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.sales, transaction))}`
        : "";
      const details = location
        ? capitalizeFirstLetterOfEachWord(`${location.location_name} - ${getAddressOfStore(location)}`)
        : "";

      handleCreateMarker(
        id_day_operation,
        day_operation_hex_color,
        markerGroup,
        String(lat),
        String(lng),
        () => null,
        () => (
          <MarkerClickComponent
            operationName={capitalizeFirstLetterOfEachWord(day_operation_name)}
            title={`${cast_string_to_date_hour_format(created_at)}${sale}`}
            details={details}
          />
        ),
        id_day_operation,
      );
    });
  }, [dayOperationsList, workDay?.id_work_day, transactionsMap, mapStores, selectedMarkerTypes, handleCreateMarker, handleDeleteMarker]);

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

  // -- Handlers --
  // Search workdays
  const handlerSearchWorkDays = async () => {
    if (initialDate === null) {
      return;
    }

    if (finalDate === null) {
      return;
    }

    toast.info("La búsqueda por fecha aún no está disponible.");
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
          DAY_OPERATIONS_ENUM.sales,
          startDateSelected.toDate(),
          endDateSelected.toDate()
        );
      } else {
        console.log("Inventory operation")
        const dayOperations: DayOperationDTO[] = await listDayOpertions({
          start_date_created_at: startDateSelected.toDate(),
          end_date_created_at: endDateSelected.toDate(),
          operation_type: [
            DAY_OPERATIONS_ENUM.end_shift_inventory,
          ]
        });
        console.log("end shift: ", DAY_OPERATIONS_ENUM.end_shift_inventory)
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
        
        
  //       // DAY_OPERATIONS_ENUM.sales,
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

  // Handle of users
  const handleSelectVendor = (selectedUsers: UserDTO[]) => {
    console.log(selectedUsers)
    setSelectedVendors(selectedUsers)
  }

  // Handle of work days
  const handleSelectWorkDay = async (idWorkDaySelected: string) => {
    // Retrieving information
    handleDeleteMarker("day-operations", "id-group");
    const workDayFound:WorkDayInformationDTO|undefined = defaultWorkDays.find((workDay) => {return workDay.id_work_day === idWorkDaySelected})
    setWorkDay(workDayFound);
    const dayOperationsList:DayOperationDTO[] =  await listDayOpertions({
      id_work_day: [ idWorkDaySelected ]
    });
    console.log("Day operations: ", dayOperationsList)
    setDayOperationsList(
      [...dayOperationsList].sort((dayOpA, dayOpB) =>
        new Date(dayOpA.created_at).getTime() - new Date(dayOpB.created_at).getTime()
      )
    );
    fetchTransactions({id_work_day: [ idWorkDaySelected ]});
    await handleRetrieveAllInventoryOperationFromWorkDay(idWorkDaySelected, dayOperationsList);
  }

  const handleSelectDayOperation = (idDayOperationselected: string) => {
    setSelectedMarker(idDayOperationselected);
  }

  const scrollToDayOperation = (idDayOperation: string) => {
    markerHighlightObserver.current?.disconnect();
    markerHighlightObserver.current = null;
    markerHighlightAnimation.current?.cancel();
    markerHighlightAnimation.current = null;

    const panel = operationsPanelRef.current;
    const card = operationCardRefs.current.get(idDayOperation);
    if (!panel || !card) {
      console.warn("No se encontró la operación seleccionada:", idDayOperation);
      return;
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting) && markerHighlightObserver.current === observer) {
          observer.disconnect();
          markerHighlightObserver.current = null;
          markerHighlightAnimation.current = card.animate(
            [{ filter: "brightness(1)" }, { filter: "brightness(0.8)" }, { filter: "brightness(1)" }],
            { duration: 1000, iterations: 2 },
          );
        }
      }, { root: panel });
      markerHighlightObserver.current = observer;
      observer.observe(card);
    }

    const top = panel.scrollTop + card.getBoundingClientRect().top - panel.getBoundingClientRect().top
      - (panel.clientHeight - card.clientHeight) / 2;
    panel.scrollTo({ top, behavior: "smooth" });
  };

  const handleMarkerSelected = (selectedMarker: IMapMarker | null) => {
    let idMarkerSelected:string|null = null;
    if (selectedMarker !== null) {
      const { id_marker } = selectedMarker;
      idMarkerSelected = id_marker;
    }
    
    setSelectedMarker(idMarkerSelected);
    if (idMarkerSelected === null) {
      pendingMarkerScroll.current = null;
      return;
    }
    if (!handleGetCollapseSection("side-info-section") || pendingMarkerScroll.current !== null) {
      pendingMarkerScroll.current = idMarkerSelected;
      if (!handleGetCollapseSection("side-info-section")) {
        handleSetCollpaseSection("side-info-section", true);
      }
    } else {
      scrollToDayOperation(idMarkerSelected);
    }
  };

  const handleRetriveWorkDays = async (): Promise<void> => {  
    let idVendors: string[]|undefined = undefined;
    if (startDateSelected !== null && endDateSelected !== null) {
      if (!startDateSelected.isValid() || !endDateSelected.isValid() || startDateSelected.isAfter(endDateSelected, "day")) {
        console.error("El rango de fechas seleccionado no es válido.");
        return;
      }
    }
    if (selectedVendors.length > 0) {
      idVendors = selectedVendors.map((vendor) => { return vendor.id_user; })
    }
    
    const workDays:WorkDayInformationDTO[] = await retrieveWorkDays(
      {
        start_date_work_day_start_range:  startDateSelected ? startDateSelected.toISOString() : undefined,
        start_date_work_day_end_range:  endDateSelected ? endDateSelected.toISOString() : undefined,
        id_user: idVendors
      }
    );
    setDefaultWorkDays(workDays)
  }

  const handleChangeRangedate = (fromDate: Dayjs, toDate: Dayjs) => {
    setStartDateSelected(fromDate);
    setEndDateSelected(toDate);
  }

  const handleReplicateFiles = async (event: ChangeEvent<HTMLInputElement, HTMLInputElement>) =>                         {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = ""; // Allows selecting the same file again.
    if (files.length === 0) return;

    const invalidFiles = files.filter(
      (file) => !file.name.toLowerCase().endsWith(".csv")
    );
    if (invalidFiles.length > 0) {
      toast.error("Selecciona únicamente archivos CSV.");
      return;
    }

    let processedCount = 0;
    let successfulCount = 0;
    const failedFiles: string[] = [];

    const syncProcessToastId = toast.loading(`Archivo actual: 0/${files.length}.`, { toastId: 'sync-process'});
    
    for (const file of files) {
      let replicationProcessResultMessage: string = `Archivo procesado exitosamente: ${file.name}`;
      let processCompletedSuccessfully: boolean = true;
      const toastId = toast.loading(`Procesando archivo: ${file.name}.`, { toastId: file.name });
      try {
        processedCount += 1;
        toast.update(syncProcessToastId, {
          render: `Archivo actual: ${processedCount}/${files.length}`,
          type: "info",
          isLoading: false,
          autoClose: false,
          closeButton: false
        });
        const csvText = await file.text();
        await replicateWorkDayShift(
          csvText,
          (message, type) => type === "info" 
            ? toast.info(message, { style: {whiteSpace: "pre-line"}}) 
            : toast.error(message, { style: {whiteSpace: "pre-line"}})
        );
        successfulCount += 1;
      } catch {
        // toast.error("", { autoClose: false, closeButton: true});
        replicationProcessResultMessage = `No se pudo procesar ${file.name}`;
        processCompletedSuccessfully = false;

        // failedFiles.push(file.name);
        // setFinishedSincronizationProcess(true);
      } finally {
        toast.update(syncProcessToastId, { closeButton: true });
        toast.update(toastId, {
          render: replicationProcessResultMessage,
          type: processCompletedSuccessfully ? "success" : "error",
          isLoading: false,
          autoClose: false,
          closeButton: true
        });
      }
    }

    if (successfulCount > 0) {
      toast.success(`${successfulCount} archivo(s) procesado(s) exitosamente.`, { autoClose: false, closeButton: true });
    }
    if (failedFiles.length > 0) {
      toast.error(
        `No se pudieron procesar: ${failedFiles.join(", ")}.`
      );
    }
  }

  return (
  <div className="w-full h-full overflow-hidden flex flex-col bg-system-secondary-background rounded-lg">
    <ToggleButtonGroup
      exclusive
      size="small"
      className="self-center shrink-0 py-2"
      aria-label="Vista de la página"
      value={perspective}
      onChange={(_, value: "consult" | "report" | null) => {
        if (value === null) return;
        setPerspective(value);
        if (value === "report") setHasOpenedReport(true);
      }}
    >
      <ToggleButton value="consult">Consultar días de trabajo</ToggleButton>
      <ToggleButton value="report">Generar reporte de días de trabajo</ToggleButton>
    </ToggleButtonGroup>

    {/* Both views stay mounted once opened so their selections are not lost */}
    {hasOpenedReport && (
      <div className={`min-h-0 flex-1 ${perspective === "report" ? "" : "hidden"}`}>
        <WorkDaysReport />
      </div>
    )}
    <div className={`w-full min-h-0 flex-1 flex-row ${perspective === "consult" ? "flex" : "hidden"}`}>
    <div className="relative flex h-full max-w-[400px]">
      <Collapse
        in={ handleGetCollapseSection("search-section") }
        orientation="horizontal"
        sx={{ height: "100%", "& .MuiCollapse-wrapper, & .MuiCollapse-wrapperInner": { height: "100%" } }}
      >
        <div className="flex flex-col h-full overflow-y-auto">
          <div className="w-full flex flex-col items-center justify-center gap-2 px-4 py-2">
            <div className="gap-2 flex flex-col items-center">
              <div className="flex flex-col">
                <Button
                  component="label"
                  variant="contained"
                  tabIndex={-1}
                  sx={{ "&:focus-within": { outline: "2px solid currentColor" } }}>
                    Sincronizar dia de trabajo
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      multiple
                      style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
                      onChange={async (event) => handleReplicateFiles(event)}
                    />
                </Button>
              </div>
              <h3 className="text-lg font-bold">Rango fecha de busqueda</h3>
              <RangeDateSelection
                onRangeChange={handleChangeRangedate}
              />
              <h3 className="text-lg font-bold">Filtros</h3>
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
              <Button 
                onClick={handleRetriveWorkDays}
                variant="contained">Buscar</Button>
            </div>
            <Divider variant="middle" flexItem className="bg-black"/>
          </div>
          <h3 className="text-center font-bold text-xl">Días de trabajo</h3>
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
                      onSelect={handleSelectWorkDay}
                      itemState={currentStatus}
                      iconStateMap={iconWorkDayStateMap}
                    />
                )})}
              </div>
            )}
          </div>
        </div>
      </Collapse>
      <div className="absolute -right-8 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full">
        <ShowHideIconButton 
          horizontalHidding={true}
          tooltipTitle={"Actualizar información de la tienda"}
          onChangeButtonState={(newState: boolean) => handleSetCollpaseSection("search-section", newState) }
          leftDownInitialState={true}
          placement="right" />
      </div>
    </div>
    <div className="relative flex h-full">
      <Collapse
        in={ handleGetCollapseSection("side-info-section") }
        orientation="horizontal"
        onEntered={() => {
          if (pendingMarkerScroll.current !== null) {
            scrollToDayOperation(pendingMarkerScroll.current);
            pendingMarkerScroll.current = null;
          }
        }}
        sx={{ height: "100%", "& .MuiCollapse-wrapper, & .MuiCollapse-wrapperInner": { height: "100%" } }}>
        <div ref={operationsPanelRef} className="flex flex-col h-full items-center overflow-y-auto p-3  min-w-[400px]">
          <ButtonGroup variant="text">
            <Button onClick={() => setWorkDayMenuSection("workDayActions")}>Día de trabajo</Button>
            <Button onClick={() => setWorkDayMenuSection("workDayOperations")}>Operaciones</Button>
          </ButtonGroup>
          { (workDay && workDayMenuSection === "workDayActions") &&
            <div className="sticky top-0 z-10 w-full bg-system-secondary-background text-center text-xl font-bold italic">
              <span>{`
                ${capitalizeFirstLetterOfEachWord(getNameOfRouteDay(routes, workDay.id_route_day))} - 
                ${cast_string_to_date_hour_format(workDay.start_date)}`}
              </span>
            </div>
          }
          { (workDay && workDayMenuSection === "workDayActions") &&              
            <WorkDayShiftSummarize 
              workDayShift={workDay}
              workDayOperation={dayOperationsList}
              workDayTransactions={transactions}
              />
          }
          { (workDay && workDayMenuSection === "workDayActions") &&
            <CheckboxPicker
              mode="inline"
              items={markerOperationTypes.map((type) => ({
                idItem: type,
                itemName: capitalizeFirstLetterOfEachWord(DAY_OPERATIONS_COMPONENTS_ATTRIBUTES[type].day_operation_name),
                selecteditem: selectedMarkerTypes.has(type),
              }))}
              onSelectItem={(id) => setSelectedMarkerTypes((previous) => new Set(previous).add(id))}
              onUnselectItem={(id) => setSelectedMarkerTypes((previous) => {
                const next = new Set(previous);
                next.delete(id);
                return next;
              })}
            />
          }
          <div className="flex flex-col gap-2">
            { dayOperationsList
              .filter((dayOp) => { return selectedMarkerTypes.has(dayOp.id_operation_type) })
              .map((dayOperation, index, arr) => {
              let description: string = "";
              let totalSelling: string|null = "";
              let idLocationOfOperationDay: string = "";
              let timeDifferenceBetweenDayOpFormat: string | undefined;
              let timeDifferenceBetweenDayOp: number | undefined;

              const { id_day_operation, id_operation_type, created_at, id_location, id_route_transaction } = dayOperation;
              const { day_operation_name, day_operation_color } = DAY_OPERATIONS_COMPONENTS_ATTRIBUTES[id_operation_type];
              
              if (index > 0) {
                const prevDayOperation: DayOperationDTO|undefined = arr.at(index - 1);
                if (prevDayOperation) {
                  timeDifferenceBetweenDayOp = differenceBetweenDatesInSeconds(created_at, prevDayOperation.created_at);
                  timeDifferenceBetweenDayOpFormat = differenceBetweenDatesWithFormat(created_at, prevDayOperation.created_at);
                }
              }

              if (id_route_transaction) {
                const transaction = transactionsMap.get(id_route_transaction);
                if (transaction) {
                  const { id_location } = transaction;
                  idLocationOfOperationDay = id_location;
                  totalSelling += "Venta: "
                  totalSelling += 
                    formatNumberAsAccountingCurrency(
                      calculateTotalAmountOfTransactionDescriptionFromTransaction(
                        DAY_OPERATIONS_ENUM.sales,
                        transaction
                      )
                  );
                }
              }
              
              if (id_location !== null) {
                idLocationOfOperationDay = id_location;
              }

              if(idLocationOfOperationDay !== null) {
                const location:LocationDTO|undefined = mapStores.get(idLocationOfOperationDay);
                if (location) {
                  const { location_name } = location;
                  description += location_name + " - " + getAddressOfStore(location);
                }
              }

              return (
              <div 
                key={id_day_operation}
                ref={(element) => {
                  if (element) operationCardRefs.current.set(id_day_operation, element);
                  else operationCardRefs.current.delete(id_day_operation);
                }}
                className="relative flex flex-col gap-1 cursor-default">
                { timeDifferenceBetweenDayOp !== undefined && timeDifferenceBetweenDayOpFormat !== undefined &&
                  <div className="flex justify-center rounded-lg" style={{ backgroundColor: getColorDependingOnTheDifferenceOfDates(timeDifferenceBetweenDayOp) }}>
                    <span>Tiempo entre operaciones: {timeDifferenceBetweenDayOpFormat}</span>
                  </div>
                }
                <div className={
                  id_day_operation === selectedMarker ?
                  "outline outline-2 rounded-lg" : ""}>
                  <ActionStateCard<null>
                    key={id_day_operation}
                    idItem={id_day_operation}
                    cardName={`${capitalizeFirstLetterOfEachWord(day_operation_name)} - ${cast_string_to_date_hour_format(created_at)}\n${totalSelling}`}
                    cardDetails={capitalizeFirstLetterOfEachWord(description)}
                    onSelect={handleSelectDayOperation}
                    itemState={null}
                    iconStateMap={new Map()}
                    cardColor={day_operation_color}
                  />
                </div>
              </div>
            )})
            }
          </div>
        </div>
      </Collapse>
      <div className="absolute -right-8 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full">
        <ShowHideIconButton 
          horizontalHidding={true}
          tooltipTitle={"Actualizar información de la tienda"}
          onChangeButtonState={(newState: boolean) => handleSetCollpaseSection("side-info-section", newState) }
          leftDownInitialState={true}
          placement="right" />
      </div>
    </div>
    <div className="w-full h-full flex flex-col items-center gap-y-1">
      <ButtonGroup variant="text">
        <Button onClick={() => setWorkDayMainSection("workDayDetails")}>Tablas</Button>
        <Button onClick={() => setWorkDayMainSection("workDayMap")}>Mapa</Button>
      </ButtonGroup>
      { workDayMainSection === "workDayDetails" &&
        <div className="overflow-y-auto h-full">
          { inventoryOperations !== null &&
            <TableInventoryVisualization 
              inventory={products.sort((a, b) => a.order_to_show - b.order_to_show)}
              initialInventory={handleRetrieveInventoryOperationFromState(DAY_OPERATIONS_ENUM.start_shift_inventory)?.at(0)}
              restockInventories={handleRetrieveInventoryOperationFromState(DAY_OPERATIONS_ENUM.restock_inventory) ?? []}
              returnedInventory={handleRetrieveInventoryOperationFromState(DAY_OPERATIONS_ENUM.end_shift_inventory)?.at(0)}
              routeTransactions={transactions}
              />
          }
          { inventoryOperations !== null &&
            <TableProductDevolutionInventoryOperationVisualization 
              availableProducts={products}
              devolutionInventory={handleRetrieveInventoryOperationFromState(DAY_OPERATIONS_ENUM.product_devolution_inventory) ?? []}
              routeTransactionOperations={transactions}
              />
          }
          { inventoryOperations !== null &&
            <div className="flex flex-col">
              <span>Dinero de acuerdo con las ventas: {formatNumberAsAccountingCurrency(transactionTotals.sales)}</span>
              <span>Dinero de acuerdo con el cambio: {formatNumberAsAccountingCurrency(transactionTotals.reposition)}</span>
              <span>Dinero de acuerdo con la devolución: {formatNumberAsAccountingCurrency(transactionTotals.devolution)}</span>
              <span>Diferencia (cambio - devolución): {formatNumberAsAccountingCurrency(devolutionDifference)}</span>
              <span>Dinero a traer en efectivo (ventas + diferencia): {formatNumberAsAccountingCurrency(cashTotal)}</span>
            </div>
          }
          <SummarizeRouteTransacionsOfTheDay
            products={productsMap}
            locations={mapStores}
            routeTransactions={transactions}
            />
        </div>  
      }
      { workDayMainSection === "workDayMap" &&
        <MarkerMap 
          markers={markers} 
          idMarkerSelected={selectedMarker} 
          // onSelectMarker={handleMarkerSelected}
          onSelectMarker={handleMarkerSelected}
          onCoordSelected={() => {}}
          // isSelecting
        />
      }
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
    </div> */}
    </div>
  </div>
  );
}