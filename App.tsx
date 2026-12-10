import React, { useEffect, useMemo, useState } from "react";
import { Search, Plus, Minus, Trash2, ChefHat, CalendarDays, Users, Package, AlertTriangle, Clock, Sparkles, CookingPot, Save, LogOut, X, CheckCircle2, Wallet, Globe, UtensilsCrossed, Sunrise, Sun, Moon, Cookie, ShoppingBasket, Pencil, Flame, ListChecks } from "lucide-react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string
);

type StoragePlace = "Refrigeración" | "Congelación" | "A la intemperie" | "Despensa seca";
type Item = { id?:string; nombre:string; cantidad:number; unidad:string; categoria:string; vencimiento:string; agotado:boolean; guardado?:StoragePlace; costo?:number; referencia?:number };
type Settings = { personas:number; dias:number; comidas:number; presupuesto:number; gastado:number };
type Momento = "Desayuno" | "Almuerzo" | "Cena" | "Entretiempo";
type PlanAssignment = { receta:string; personas:number; ingredientes:{nombre:string; cantidad:number; unidad:string}[] };
type PlanDay = { fecha:string; personas:number; porMomento?:Partial<Record<Momento,number>>; desayuno:PlanAssignment|null; almuerzo:PlanAssignment|null; cena:PlanAssignment|null; entretiempo:PlanAssignment|null };
type ShoppingItem = { id?:string; nombre:string; cantidad:number; unidad:string; motivo:string; comprado:boolean; costo?:number };

const categories = ["Granos","Enlatados","Aceites","Especias","Lácteos","Verduras","Proteínas","Frutas","Harinas","Dulces","Bebidas","Otros"];
const units = ["kg","g","L","ml","unidades"];
const storages: StoragePlace[] = ["Refrigeración","Congelación","A la intemperie","Despensa seca"];
const momentos: Momento[] = ["Desayuno","Almuerzo","Cena","Entretiempo"];
const cocinas = ["Peruana","Vegetariana","Japonesa","Coreana","Italiana","Mexicana","China","Internacional"];
const cocinasPropias = ["Peruana","Vegetariana","Japonesa","Coreana","Otra"];

const quickFoods: Item[] = [
  {nombre:"Arroz",cantidad:2,unidad:"kg",categoria:"Granos",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:2},
  {nombre:"Frijoles",cantidad:1,unidad:"kg",categoria:"Granos",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:1},
  {nombre:"Lentejas",cantidad:1,unidad:"kg",categoria:"Granos",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:1},
  {nombre:"Pasta",cantidad:1,unidad:"kg",categoria:"Granos",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:1},
  {nombre:"Aceite vegetal",cantidad:1,unidad:"L",categoria:"Aceites",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:1},
  {nombre:"Sal",cantidad:1,unidad:"kg",categoria:"Especias",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:1},
  {nombre:"Azúcar",cantidad:1,unidad:"kg",categoria:"Dulces",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:1},
  {nombre:"Harina",cantidad:1,unidad:"kg",categoria:"Harinas",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:1},
  {nombre:"Leche en polvo",cantidad:1,unidad:"kg",categoria:"Lácteos",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:1},
  {nombre:"Atún enlatado",cantidad:4,unidad:"unidades",categoria:"Enlatados",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:4},
  {nombre:"Tomate enlatado",cantidad:3,unidad:"unidades",categoria:"Enlatados",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:3},
  {nombre:"Avena",cantidad:1,unidad:"kg",categoria:"Granos",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:1},
];
const defaultItems: Item[] = [
  {nombre:"Arroz",cantidad:3,unidad:"kg",categoria:"Granos",vencimiento:"2026-07-20",agotado:false,guardado:"Despensa seca",costo:6,referencia:3},
  {nombre:"Lentejas",cantidad:1.5,unidad:"kg",categoria:"Granos",vencimiento:"2026-09-10",agotado:false,guardado:"Despensa seca",costo:7,referencia:1.5},
  {nombre:"Atún enlatado",cantidad:4,unidad:"unidades",categoria:"Enlatados",vencimiento:"2026-12-01",agotado:false,guardado:"Despensa seca",costo:5,referencia:4},
  {nombre:"Tomate enlatado",cantidad:3,unidad:"unidades",categoria:"Enlatados",vencimiento:"2026-11-15",agotado:false,guardado:"Despensa seca",costo:4,referencia:3},
  {nombre:"Avena",cantidad:0.8,unidad:"kg",categoria:"Granos",vencimiento:"2026-05-18",agotado:false,guardado:"Despensa seca",costo:6,referencia:0.8},
  {nombre:"Aceite vegetal",cantidad:1,unidad:"L",categoria:"Aceites",vencimiento:"2026-10-01",agotado:false,guardado:"Despensa seca",costo:9,referencia:1},
  {nombre:"Huevos",cantidad:12,unidad:"unidades",categoria:"Proteínas",vencimiento:"2026-02-20",agotado:false,guardado:"Refrigeración",costo:0.6,referencia:12},
  {nombre:"Papas",cantidad:2,unidad:"kg",categoria:"Verduras",vencimiento:"2026-02-14",agotado:false,guardado:"A la intemperie",costo:3,referencia:2},
];

type Recipe = { id?:string; nombre:string; cocina:string; momento:Momento; tiempo:string; porciones:number; nivel:string; consumo:"Bajo"|"Medio"|"Alto"; economica:boolean; picante:boolean; ingredientes:{nombre:string; cantidad:number; unidad:string}[]; pasos:string[]; nota:string; mia?:boolean };
const recipes: Recipe[] = [
  {nombre:"Avena con plátano",cocina:"Vegetariana",momento:"Desayuno",tiempo:"10 min",porciones:2,nivel:"Fácil",consumo:"Bajo",economica:true,picante:false,ingredientes:[{nombre:"Avena",cantidad:.16,unidad:"kg"}],pasos:["Calienta agua o leche.","Agrega la avena y remueve 5 minutos.","Sirve con plátano en rodajas."],nota:"Desayuno económico y completo."},
  {nombre:"Avena cremosa",cocina:"Vegetariana",momento:"Desayuno",tiempo:"12 min",porciones:2,nivel:"Fácil",consumo:"Bajo",economica:true,picante:false,ingredientes:[{nombre:"Avena",cantidad:.16,unidad:"kg"},{nombre:"Leche en polvo",cantidad:.05,unidad:"kg"}],pasos:["Disuelve la leche en polvo.","Cocina la avena en esa mezcla.","Endulza con un poco de azúcar."],nota:"Buena opción cuando hay poca leche."},
  {nombre:"Onigiri de arroz con atún",cocina:"Japonesa",momento:"Desayuno",tiempo:"20 min",porciones:2,nivel:"Media",consumo:"Medio",economica:true,picante:false,ingredientes:[{nombre:"Arroz",cantidad:.3,unidad:"kg"},{nombre:"Atún enlatado",cantidad:1,unidad:"unidades"}],pasos:["Cocina el arroz y déjalo tibio.","Mezcla el atún escurrido con sal.","Forma bolitas o triángulos con el arroz y el relleno."],nota:"Se lleva fácil y rinde."},
  {nombre:"Tortilla de verduras",cocina:"Peruana",momento:"Desayuno",tiempo:"20 min",porciones:2,nivel:"Media",consumo:"Medio",economica:true,picante:false,ingredientes:[{nombre:"Huevos",cantidad:4,unidad:"unidades"},{nombre:"Papas",cantidad:.3,unidad:"kg"}],pasos:["Corta y cocina la papa.","Bate los huevos con sal.","Une todo y cuaja en sartén a fuego bajo."],nota:"Puedes usar la verdura que tengas."},
  {nombre:"Panqueques de avena y plátano",cocina:"Vegetariana",momento:"Entretiempo",tiempo:"15 min",porciones:2,nivel:"Fácil",consumo:"Bajo",economica:true,picante:false,ingredientes:[{nombre:"Avena",cantidad:.12,unidad:"kg"},{nombre:"Huevos",cantidad:2,unidad:"unidades"}],pasos:["Tritura la avena con el plátano y los huevos.","Cocina porciones en sartén.","Sirve tibio."],nota:"Snack rendidor sin harina refinada."},
  {nombre:"Arroz con lentejas",cocina:"Peruana",momento:"Almuerzo",tiempo:"40 min",porciones:4,nivel:"Fácil",consumo:"Bajo",economica:true,picante:false,ingredientes:[{nombre:"Arroz",cantidad:.4,unidad:"kg"},{nombre:"Lentejas",cantidad:.3,unidad:"kg"}],pasos:["Enjuaga las lentejas y cocínalas 20 minutos.","Añade el arroz, agua y sal.","Cocina a fuego bajo hasta que el grano esté suave."],nota:"Rinde y sacia; ideal para racionar."},
  {nombre:"Lentejas guisadas",cocina:"Peruana",momento:"Almuerzo",tiempo:"45 min",porciones:4,nivel:"Media",consumo:"Medio",economica:true,picante:false,ingredientes:[{nombre:"Lentejas",cantidad:.4,unidad:"kg"},{nombre:"Tomate enlatado",cantidad:1,unidad:"unidades"}],pasos:["Cocina las lentejas hasta que estén tiernas.","Agrega el tomate y sazona.","Deja espesar 10 minutos."],nota:"Guarda la mitad si sobra."},
  {nombre:"Frijoles con arroz",cocina:"Mexicana",momento:"Almuerzo",tiempo:"50 min",porciones:4,nivel:"Media",consumo:"Medio",economica:true,picante:false,ingredientes:[{nombre:"Frijoles",cantidad:.4,unidad:"kg"},{nombre:"Arroz",cantidad:.4,unidad:"kg"}],pasos:["Cocina los frijoles hasta que estén suaves.","Prepara el arroz por separado.","Sirve juntos y sazona."],nota:"Sin picante. Combinación completa de proteína vegetal."},
  {nombre:"Pasta con tomate",cocina:"Italiana",momento:"Almuerzo",tiempo:"25 min",porciones:3,nivel:"Fácil",consumo:"Bajo",economica:true,picante:false,ingredientes:[{nombre:"Pasta",cantidad:.35,unidad:"kg"},{nombre:"Tomate enlatado",cantidad:1,unidad:"unidades"}],pasos:["Cuece la pasta con sal.","Calienta el tomate con aceite.","Mezcla y sirve caliente."],nota:"Guarda una porción para el día siguiente."},
  {nombre:"Sopa de fideos",cocina:"China",momento:"Almuerzo",tiempo:"25 min",porciones:4,nivel:"Fácil",consumo:"Bajo",economica:true,picante:false,ingredientes:[{nombre:"Pasta",cantidad:.3,unidad:"kg"},{nombre:"Tomate enlatado",cantidad:1,unidad:"unidades"}],pasos:["Sofríe el tomate con un poco de aceite.","Agrega agua caliente y sal.","Añade los fideos y cocina hasta que estén al dente."],nota:"Usa solo la pasta necesaria."},
  {nombre:"Arroz chaufa suave",cocina:"Peruana",momento:"Cena",tiempo:"30 min",porciones:3,nivel:"Media",consumo:"Medio",economica:true,picante:false,ingredientes:[{nombre:"Arroz",cantidad:.35,unidad:"kg"},{nombre:"Huevos",cantidad:2,unidad:"unidades"}],pasos:["Cocina el arroz y déjalo enfriar un poco.","Fríe el huevo revuelto.","Saltea todo junto con un chorrito de aceite."],nota:"Versión sin picante, con lo que hay."},
  {nombre:"Bibimbap sencillo sin picante",cocina:"Coreana",momento:"Cena",tiempo:"35 min",porciones:2,nivel:"Media",consumo:"Medio",economica:false,picante:false,ingredientes:[{nombre:"Arroz",cantidad:.3,unidad:"kg"},{nombre:"Huevos",cantidad:2,unidad:"unidades"},{nombre:"Papas",cantidad:.2,unidad:"kg"}],pasos:["Cocina el arroz y la papa.","Fríe los huevos.","Sirve en tazones con cada ingrediente separado."],nota:"Sin picante. Cada persona mezcla su tazón."},
  {nombre:"Arroz con atún",cocina:"Peruana",momento:"Cena",tiempo:"30 min",porciones:3,nivel:"Fácil",consumo:"Bajo",economica:true,picante:false,ingredientes:[{nombre:"Arroz",cantidad:.3,unidad:"kg"},{nombre:"Atún enlatado",cantidad:1,unidad:"unidades"}],pasos:["Cocina el arroz.","Mezcla el atún escurrido.","Sazona con aceite y sal."],nota:"Una lata rinde para varias personas."},
  {nombre:"Sopa de lentejas y papa",cocina:"Vegetariana",momento:"Cena",tiempo:"40 min",porciones:4,nivel:"Media",consumo:"Bajo",economica:true,picante:false,ingredientes:[{nombre:"Lentejas",cantidad:.3,unidad:"kg"},{nombre:"Papas",cantidad:.4,unidad:"kg"}],pasos:["Cocina las lentejas y la papa.","Sazona al gusto.","Sirve caliente con un chorrito de aceite."],nota:"Espesa sin necesidad de harina."},
  {nombre:"Ensalada de atún",cocina:"Internacional",momento:"Almuerzo",tiempo:"12 min",porciones:2,nivel:"Fácil",consumo:"Bajo",economica:true,picante:false,ingredientes:[{nombre:"Atún enlatado",cantidad:1,unidad:"unidades"}],pasos:["Escurre el atún.","Mézclalo con sal, limón y aceite.","Sirve con pan o arroz si lo deseas."],nota:"Sin cocción, perfecta para días calurosos."},
  {nombre:"Papas con huevo",cocina:"Peruana",momento:"Cena",tiempo:"25 min",porciones:2,nivel:"Fácil",consumo:"Bajo",economica:true,picante:false,ingredientes:[{nombre:"Papas",cantidad:.5,unidad:"kg"},{nombre:"Huevos",cantidad:3,unidad:"unidades"}],pasos:["Cocina las papas en trozos.","Agrega los huevos batidos.","Remueve hasta que cuajen."],nota:"Plato rendidor con pocos ingredientes."},
  {nombre:"Gimbap sencillo",cocina:"Coreana",momento:"Entretiempo",tiempo:"30 min",porciones:2,nivel:"Media",consumo:"Medio",economica:false,picante:false,ingredientes:[{nombre:"Arroz",cantidad:.3,unidad:"kg"},{nombre:"Huevos",cantidad:2,unidad:"unidades"}],pasos:["Cocina el arroz y el huevo en tiras.","Enrolla el arroz con el huevo.","Corta en rodajas para compartir."],nota:"Sin picante. Ideal para compartir."},
  {nombre:"Mazamorra de avena",cocina:"Peruana",momento:"Entretiempo",tiempo:"15 min",porciones:3,nivel:"Fácil",consumo:"Bajo",economica:true,picante:false,ingredientes:[{nombre:"Avena",cantidad:.15,unidad:"kg"},{nombre:"Azúcar",cantidad:.03,unidad:"kg"}],pasos:["Cocina la avena en agua.","Endulza y remueve hasta espesar.","Sirve tibia."],nota:"Entretiempo caliente, económico y rendidor."},
  {nombre:"Arroz a la jardinera con huevo",cocina:"Italiana",momento:"Almuerzo",tiempo:"35 min",porciones:3,nivel:"Media",consumo:"Medio",economica:false,picante:false,ingredientes:[{nombre:"Arroz",cantidad:.35,unidad:"kg"},{nombre:"Huevos",cantidad:2,unidad:"unidades"},{nombre:"Tomate enlatado",cantidad:1,unidad:"unidades"}],pasos:["Sofríe el tomate.","Añade el arroz y agua.","Sirve con huevo cocido."],nota:"Un solo plato completo."},
];

async function api(action: string, args: any) {
  // action viene como "records.list", "records.create", etc.
  const parts = action.split(".");
  const op = parts[1]; // list, create, replace, delete
  const collection = args.collection as string;

  const tableMap: Record<string, string> = {
    pantry_items: "pantry_items",
    pantry_settings: "pantry_settings",
    pantry_plan: "pantry_plan",
    pantry_recipes: "pantry_recipes",
    pantry_shopping: "pantry_shopping",
  };

  const table = tableMap[collection];
  if (!table) throw new Error("Tabla no encontrada: " + collection);

  // LISTAR
  if (op === "list") {
    const { data, error } = await supabase.from(table).select("id, value");
    if (error) throw new Error(error.message);
    return { records: (data || []).map((r: any) => ({ id: r.id, value: r.value })) };
  }

    // CREAR
  if (op == "create") {
    // Usamos la llave que tu app ya genera para no duplicar
    const id = args.idempotency_key || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const { data, error } = await supabase
      .from(table)
      .upsert({ id: id, value: args.value })
      .select("id")
      .single();
    if (error) {
      throw new Error(error.message);
    }
    return { id: data.id };
  }

  // REEMPLAZAR / ACTUALIZAR
  if (op === "replace") {
    const { error } = await supabase
      .from(table)
      .update({ value: args.value })
      .eq("id", args.id);
    if (error) throw new Error(error.message);
    return { id: args.id };
  }

  // ELIMINAR
  if (op === "delete") {
    const { error } = await supabase.from(table).delete().eq("id", args.id);
    if (error) throw new Error(error.message);
    return {};
  }

  throw new Error("Acción no soportada: " + action);
}
function daysTo(date:string){ if(!date) return 999; const d = Math.ceil((new Date(date).getTime() - new Date().setHours(0,0,0,0))/86400000); return d; }
function storageBonus(g?:StoragePlace){ if(g==="Congelación") return 30; if(g==="Refrigeración") return 3; if(g==="A la intemperie") return -2; return 0; }
function adjustedDays(item:Item){ if(!item.vencimiento) return 999; return daysTo(item.vencimiento)+storageBonus(item.guardado); }
function fmt(n:number){ return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/,""); }
function displayQty(cantidad:number, unidad:string){ if(unidad==="g" && cantidad>=1000) return `${fmt(cantidad/1000)} kg`; if(unidad==="ml" && cantidad>=1000) return `${fmt(cantidad/1000)} L`; return `${fmt(cantidad)} ${unidad}`; }
function toKg(cantidad:number, unidad:string){ if(unidad==="kg") return cantidad; if(unidad==="g") return cantidad/1000; if(unidad==="L") return cantidad; if(unidad==="ml") return cantidad/1000; if(unidad==="unidades") return cantidad*0.08; if(unidad==="latas") return cantidad*0.4; return cantidad; }
function findStock(items:Item[], name:string){ return items.find(i=>i.nombre.toLowerCase()===name.toLowerCase()); }
function makePlanDays(dias:number, personas:number, prev:PlanDay[]=[]):PlanDay[]{
  const out:PlanDay[]=[]; const today=new Date(); today.setHours(0,0,0,0);
  for(let i=0;i<dias;i++){ const d=new Date(today); d.setDate(today.getDate()+i); const fecha=d.toISOString().slice(0,10); const old=prev.find(p=>p.fecha===fecha); out.push(old?{...old,porMomento:old.porMomento||{}}:{fecha,personas,porMomento:{},desayuno:null,almuerzo:null,cena:null,entretiempo:null}); }
  return out;
}
function scaledIngredients(r:Recipe, personas:number){ const f=personas/Math.max(1,r.porciones); return r.ingredientes.map(g=>({...g,cantidad:Math.round(g.cantidad*f*100)/100})); }
function momentKey(m:Momento){ return m.toLowerCase() as "desayuno"|"almuerzo"|"cena"|"entretiempo"; }

export default function App(){
  const [view,setView]=useState<"inventario"|"agregar"|"plan"|"recetas"|"mis-recetas"|"compras">("inventario");
  const [items,setItems]=useState<Item[]>(defaultItems);
  const [settings,setSettings]=useState<Settings>({personas:3,dias:7,comidas:2,presupuesto:0,gastado:0});
  const [planDays,setPlanDays]=useState<PlanDay[]>(()=>makePlanDays(7,3));
  const [myRecipes,setMyRecipes]=useState<Recipe[]>([]);
  const [shopping,setShopping]=useState<ShoppingItem[]>([]);
  const [shoppingResult,setShoppingResult]=useState<{saved:number;remaining:number;error:string|null;reloadError:string|null}|null>(null);
  const [shoppingBusy,setShoppingBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [dirty,setDirty]=useState(false);
  const [message,setMessage]=useState("");
  const [search,setSearch]=useState("");
  const [cat,setCat]=useState("Todas");
  const [storageFilter,setStorageFilter]=useState("Todos");
  const [onlySoon,setOnlySoon]=useState(false);
  const [onlyPossible,setOnlyPossible]=useState(false);
  const [recipeMoment,setRecipeMoment]=useState("Todos");
  const [recipeCocina,setRecipeCocina]=useState("Todas");
  const [onlyEconomica,setOnlyEconomica]=useState(false);
  const [onlyNoPicante,setOnlyNoPicante]=useState(true);
  const [onlyExpiringRecipes,setOnlyExpiringRecipes]=useState(false);
  const [selectedRecipe,setSelectedRecipe]=useState<Recipe|null>(null);
  const [form,setForm]=useState<Item>({nombre:"",cantidad:1,unidad:"kg",categoria:"Granos",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:1});
  const [confirmDelete,setConfirmDelete]=useState<Item|null>(null);
  const [confirmDeleteRecipe,setConfirmDeleteRecipe]=useState<Recipe|null>(null);
  const [picker,setPicker]=useState<{day:number; momento:Momento}|null>(null);
  const [pickerOnlySoon,setPickerOnlySoon]=useState(false);
  const [assignConfirm,setAssignConfirm]=useState<{day:number; momento:Momento; recipe:Recipe; personas:number}|null>(null);
  const [cookConfirm,setCookConfirm]=useState<{recipe:Recipe; personas:number}|null>(null);
  const [leaveOpen,setLeaveOpen]=useState(false);
  const [showSuggestions,setShowSuggestions]=useState(false);
  const [applyForDay,setApplyForDay]=useState<Record<string,number>>({});
  // Formulario de receta propia
  const [recipeFormOpen,setRecipeFormOpen]=useState(false);
  const [recipeForm,setRecipeForm]=useState<{id?:string; nombre:string; cocina:string; momento:Momento; porciones:number; tiempo:string; nivel:string; economica:boolean; nota:string; pasosText:string; ingredientes:{nombre:string; cantidad:number; unidad:string}[]}>({nombre:"",cocina:"Peruana",momento:"Almuerzo",porciones:2,tiempo:"20 min",nivel:"Fácil",economica:true,nota:"",pasosText:"",ingredientes:[]});
  const [ingPick,setIngPick]=useState<string>("");
  const [ingCustom,setIngCustom]=useState("");
  const [ingQty,setIngQty]=useState(1);
  const [ingUnit,setIngUnit]=useState("kg");

  const allRecipes = useMemo(()=>[...recipes, ...myRecipes],[myRecipes]);

  async function reloadShopping(){
    const data = await api("records.list",{collection:"pantry_shopping"});
    setShopping((data.records||[]).map((r:any)=>({...r.value,id:r.id})));
  }
  async function createShoppingRow(row:ShoppingItem){
    const key = `shop-${row.nombre.toLowerCase().replace(/[^a-z0-9]+/g,"-")}-${row.motivo.replace(/[^a-z0-9]+/gi,"-")}-${Date.now()}-${Math.floor(Math.random()*10000)}`;
    await api("records.create",{collection:"pantry_shopping",value:row,idempotency_key:key});
  }

  async function load(){
    try{
      const [a,c,p,r,s]=await Promise.all([
        api("records.list",{collection:"pantry_items"}).catch(()=>null),
        api("records.list",{collection:"pantry_settings"}).catch(()=>null),
        api("records.list",{collection:"pantry_plan"}).catch(()=>null),
        api("records.list",{collection:"pantry_recipes"}).catch(()=>null),
        api("records.list",{collection:"pantry_shopping"}).catch(()=>null),
      ]);
      if(a?.records?.length) setItems(a.records.map((r:any)=>({...r.value,id:r.id,guardado:r.value.guardado||"Despensa seca",costo:r.value.costo||0,referencia:r.value.referencia||r.value.cantidad})));
      let nextSettings:Settings={personas:3,dias:7,comidas:2,presupuesto:0,gastado:0};
      if(c?.records?.length){ nextSettings={presupuesto:0,gastado:0,...c.records[0].value}; setSettings(nextSettings); }
      if(p?.records?.length && p.records[0].value?.days?.length) setPlanDays(p.records[0].value.days.map((d:any)=>({...d,porMomento:d.porMomento||{}})));
      else setPlanDays(makePlanDays(nextSettings.dias,nextSettings.personas));
      if(r?.records?.length) setMyRecipes(r.records.map((x:any)=>({...x.value,id:x.id,mia:true})));
      if(s?.records?.length) setShopping(s.records.map((x:any)=>({...x.value,id:x.id})));
    }catch{ setMessage("Sin conexión con el guardado. Puedes seguir usando la despensa en esta sesión."); }
    finally{ setLoading(false); }
  }
  useEffect(()=>{ load(); },[]);
  useEffect(()=>{
    if(!dirty) return;
    const h=(e:BeforeUnloadEvent)=>{ e.preventDefault(); (e as any).returnValue="¿Quieres guardar los cambios antes de salir?"; };
    window.addEventListener("beforeunload",h); return ()=>window.removeEventListener("beforeunload",h);
  },[dirty]);

  function getBlockPersonas(day:PlanDay, m:Momento){ return day.porMomento?.[m] ?? day.personas; }
  function setBlockPersonas(dayIdx:number, m:Momento, n:number){
    const clamped = Math.max(1, Math.min(30, n));
    const next=[...planDays]; const d={...next[dayIdx]};
    const key=momentKey(m); const a=(d as any)[key] as PlanAssignment|null;
    if(a) (d as any)[key]={...a,personas:clamped};
    d.porMomento={...(d.porMomento||{}),[m]:clamped};
    next[dayIdx]=d; savePlan(next);
  }
  function applyToWholeDay(dayIdx:number, n:number){
    const clamped=Math.max(1,Math.min(30,n));
    const next=[...planDays]; const d={...next[dayIdx]};
    d.personas=clamped; d.porMomento={Desayuno:clamped,Almuerzo:clamped,Cena:clamped,Entretiempo:clamped};
    (["desayuno","almuerzo","cena","entretiempo"] as const).forEach(k=>{ if((d as any)[k]) (d as any)[k]={...(d as any)[k],personas:clamped}; });
    next[dayIdx]=d; savePlan(next); setMessage(`Todas las comidas del día ${dayIdx+1} quedaron para ${clamped} personas.`);
  }

  async function saveSettings(next:Settings){
    setSettings(next); setDirty(true);
    try{
      const existing = await api("records.list",{collection:"pantry_settings"});
      if(existing.records?.length) await api("records.replace",{collection:"pantry_settings",id:existing.records[0].id,value:next});
      else await api("records.create",{collection:"pantry_settings",value:next,idempotency_key:"settings-"+Date.now()});
      setDirty(false);
    }catch{ setMessage("El plan se aplicó en pantalla, pero no se pudo guardar."); }
  }
  async function savePlan(next:PlanDay[]){
    setPlanDays(next); setDirty(true);
    try{
      const existing = await api("records.list",{collection:"pantry_plan"});
      if(existing.records?.length) await api("records.replace",{collection:"pantry_plan",id:existing.records[0].id,value:{days:next}});
      else await api("records.create",{collection:"pantry_plan",value:{days:next},idempotency_key:"plan-"+Date.now()});
      setDirty(false);
    }catch{ setMessage("El plan se aplicó en pantalla, pero no se pudo guardar."); }
  }
    async function saveAll(){
    setSaving(true); setMessage("");
    try{
      const nextItems: Item[] = [];
      const nextItems: Item[] = [];
      for(const it of items){
        if(it.id){
          await api("records.replace",{collection:"pantry_items",id:it.id,value:it});
          nextItems.push(it);
        } else {
          const rec = await api("records.create",{collection:"pantry_items",value:it,idempotency_key:`item-${it.nombre}-${Date.now()}-${Math.random().toString(36).slice(2)}`});
          nextItems.push({...it, id: rec.id});
        }
      }
      setItems(nextItems);
          nextItems.push(it);
        } else {
          const rec = await api("records.create",{collection:"pantry_items",value:it,idempotency_key:`item-${it.nombre}-${Date.now()}-${Math.random().toString(36).slice(2)}`});
          nextItems.push({...it, id: rec.id});
        }
      }
      setItems(nextItems);
      await saveSettings(settings); await savePlan(planDays);
      setDirty(false); setMessage("Cambios guardados. Puedes cerrar la página con tranquilidad.");
    }catch(e:any){ setMessage(e.message||"No se pudo guardar todo."); }
    setSaving(false);
  }
  async function createItem(value:Item){
    setSaving(true); setMessage("");
    try{
      const withRef={...value,referencia:value.cantidad};
      const rec = await api("records.create",{collection:"pantry_items",value:withRef,idempotency_key:`item-${value.nombre}-${Date.now()}`});
      setItems(p=>[...p,{...withRef,id:rec.id}]); setMessage(`${value.nombre} agregado a la despensa.`);
    }catch(e:any){ setMessage(e.message); }
    setSaving(false);
  }
  async function updateItem(next:Item){
    setItems(p=>p.map(x=>x.nombre===next.nombre?next:x));
    try{
      if(next.id){
        await api("records.replace",{collection:"pantry_items",id:next.id,value:next});
      } else {
        const rec = await api("records.create",{collection:"pantry_items",value:next,idempotency_key:`item-${next.nombre}-${Date.now()}-${Math.random().toString(36).slice(2)}`});
        setItems(p=>p.map(x=>x.nombre===next.nombre?{...next,id:rec.id}:x));
      }
    }catch{ setMessage("Cambio aplicado en pantalla, pero no se guardó."); }
  }
  async function deleteItem(item:Item){
    if(item.id){ try{ await api("records.delete",{collection:"pantry_items",id:item.id}); }catch{ setMessage("No se pudo eliminar."); return; } }
    setItems(p=>p.filter(x=>x!==item)); setConfirmDelete(null); setMessage(`${item.nombre} eliminado.`);
  }

  // ---- Recetas propias ----
  function startNewRecipe(){
    setRecipeForm({nombre:"",cocina:"Peruana",momento:"Almuerzo",porciones:2,tiempo:"20 min",nivel:"Fácil",economica:true,nota:"",pasosText:"",ingredientes:[]});
    setIngPick(""); setIngCustom(""); setIngQty(1); setIngUnit("kg"); setRecipeFormOpen(true);
  }
  function startEditRecipe(r:Recipe){
    setRecipeForm({id:r.id,nombre:r.nombre,cocina:r.cocina,momento:r.momento,porciones:r.porciones,tiempo:r.tiempo,nivel:r.nivel,economica:r.economica,nota:r.nota,pasosText:r.pasos.join("\n"),ingredientes:r.ingredientes.map(g=>({...g}))});
    setRecipeFormOpen(true);
  }
  function addRecipeIngredient(){
    const name = ingPick==="__nuevo__" ? ingCustom.trim() : ingPick;
    if(!name){ setMessage("Elige un ingrediente del inventario o escribe uno nuevo."); return; }
    if(ingQty<=0){ setMessage("La cantidad debe ser mayor a 0."); return; }
    setRecipeForm(f=>({...f,ingredientes:[...f.ingredientes,{nombre:name,cantidad:ingQty,unidad:ingUnit}]}));
    setIngPick(""); setIngCustom(""); setIngQty(1);
  }
  async function saveMyRecipe(e:React.FormEvent){
    e.preventDefault();
    const pasos = recipeForm.pasosText.split("\n").map(s=>s.trim()).filter(Boolean);
    if(!recipeForm.nombre.trim()){ setMessage("Escribe el nombre de tu receta."); return; }
    if(!recipeForm.ingredientes.length){ setMessage("Añade al menos un ingrediente a tu receta."); return; }
    if(!pasos.length){ setMessage("Escribe al menos un paso."); return; }
    const value:Recipe = {nombre:recipeForm.nombre.trim(),cocina:recipeForm.cocina,momento:recipeForm.momento,tiempo:recipeForm.tiempo||"20 min",porciones:Math.max(1,recipeForm.porciones),nivel:recipeForm.nivel,consumo:"Medio",economica:recipeForm.economica,picante:false,ingredientes:recipeForm.ingredientes, pasos, nota:recipeForm.nota, mia:true};
    setSaving(true);
    try{
      if(recipeForm.id){
        await api("records.replace",{collection:"pantry_recipes",id:recipeForm.id,value:value});
        setMyRecipes(p=>p.map(x=>x.id===recipeForm.id?{...value,id:recipeForm.id}:x));
        setMessage(`Tu receta “${value.nombre}” se actualizó.`);
      } else {
        const rec = await api("records.create",{collection:"pantry_recipes",value:value,idempotency_key:`recipe-${value.nombre}-${Date.now()}`});
        setMyRecipes(p=>[...p,{...value,id:rec.id}]);
        setMessage(`Tu receta “${value.nombre}” quedó guardada.`);
      }
      setRecipeFormOpen(false);
    }catch(err:any){ setMessage(err.message||"No se pudo guardar tu receta."); }
    setSaving(false);
  }
  async function deleteMyRecipe(r:Recipe){
    if(r.id){ try{ await api("records.delete",{collection:"pantry_recipes",id:r.id}); }catch{ setMessage("No se pudo eliminar tu receta."); return; } }
    setMyRecipes(p=>p.filter(x=>x!==r)); setConfirmDeleteRecipe(null); setMessage(`Tu receta “${r.nombre}” se eliminó.`);
  }

  // ---- Por vencer en recetas ----
  function expiringIngredients(r:Recipe){
    return r.ingredientes.map(g=>{
      const s=findStock(items,g.nombre);
      if(!s || !s.vencimiento || s.agotado) return null;
      const d=adjustedDays(s);
      return d<=7 ? {nombre:g.nombre, dias:d, cantidad:s.cantidad, unidad:s.unidad} : null;
    }).filter(Boolean) as {nombre:string; dias:number; cantidad:number; unidad:string}[];
  }
  function hasExpiring(r:Recipe){ return expiringIngredients(r).length>0; }

  const filtered = items.filter(i=>{
    const q=search.toLowerCase(); const match=!q || i.nombre.toLowerCase().includes(q);
    const c=cat==="Todas"||i.categoria===cat; const s=storageFilter==="Todos"||i.guardado===storageFilter;
    const soon=!onlySoon||adjustedDays(i)<=7;
    return match&&c&&s&&soon;
  });
  const soonCount = items.filter(i=>!i.agotado && adjustedDays(i)<=7 && adjustedDays(i)>=0).length;
  const lowCount = items.filter(i=>!i.agotado && i.referencia && i.referencia>0 && i.cantidad/i.referencia<0.2).length;
  const active = items.filter(i=>!i.agotado && i.cantidad>0);
  const totalKg = useMemo(()=>items.reduce((s,i)=>s+toKg(i.cantidad,i.unidad),0),[items]);
  const estimatedDays = useMemo(()=>{
    const avgPersonas = planDays.length? planDays.reduce((s,d)=>s+d.personas,0)/planDays.length : settings.personas;
    const daily = Math.max(0.2, avgPersonas*0.45);
    return Math.max(0, Math.round(totalKg/daily));
  },[items,planDays,settings.personas,totalKg]);
  const rationMode = estimatedDays>=settings.dias ? "Modo Normal" : estimatedDays>=Math.max(2,settings.dias*0.6) ? "Modo Ahorro" : "Modo Escaso";
  const modeColor = rationMode==="Modo Normal"?"#2f6b4f":rationMode==="Modo Ahorro"?"#b7791f":"#c94a3c";

  function dayStatus(idx:number){
    let remaining=totalKg;
    for(let k=0;k<=idx;k++){
      const d=planDays[k]; if(!d) continue;
      const assigned = [d.desayuno,d.almuerzo,d.cena,d.entretiempo].filter(Boolean) as PlanAssignment[];
      const need = assigned.length ? assigned.reduce((s,a)=>s+a.ingredientes.reduce((x,g)=>x+toKg(g.cantidad,g.unidad),0),0) : d.personas*0.45;
      remaining-=need;
    }
    if(remaining>=totalKg*0.25) return {label:"Alcanza",color:"#2f6b4f",bg:"#dceadd"};
    if(remaining>=0) return {label:"Justo",color:"#8a5a00",bg:"#fff0bd"};
    return {label:"No alcanza",color:"#fff",bg:"#c94a3c"};
  }

  function recipePossible(r:Recipe){ return r.ingredientes.every(g=>{ const s=findStock(items,g.nombre); return s && !s.agotado && s.cantidad>=g.cantidad; }); }
  function recipeCost(r:Recipe, personas:number){
    const scaled=scaledIngredients(r,personas);
    return scaled.reduce((s,g)=>{ const st=findStock(items,g.nombre); return s+(st?.costo||0)*g.cantidad; },0);
  }
  const visibleRecipes = allRecipes.filter(r=>{
    if(recipeMoment!=="Todos" && r.momento!==recipeMoment) return false;
    if(recipeCocina!=="Todas" && r.cocina!==recipeCocina) return false;
    if(onlyEconomica && !r.economica) return false;
    if(onlyNoPicante && r.picante) return false;
    if(onlyPossible && !recipePossible(r)) return false;
    if(onlyExpiringRecipes && !hasExpiring(r)) return false;
    return true;
  });
  const suggestions = allRecipes.filter(r=>r.consumo==="Bajo" && r.economica).slice(0,6);

  // ---- Lista de compras ----
  function computeShoppingSuggestions():ShoppingItem[]{
    const map = new Map<string,ShoppingItem>();
    const add = (nombre:string,cantidad:number,unidad:string,motivo:string,costo?:number)=>{
      if(cantidad<=0) return;
      const key = `${nombre.toLowerCase()}|${unidad}`;
      const prev = map.get(key);
      if(prev){ prev.cantidad = Math.round((prev.cantidad+cantidad)*100)/100; if(!prev.motivo.includes(motivo)) prev.motivo = `${prev.motivo} · ${motivo}`; if(costo) prev.costo=costo; }
      else map.set(key,{nombre,cantidad:Math.round(cantidad*100)/100,unidad,motivo,comprado:false,costo});
    };
    // a) falta para completar el plan
    for(const day of planDays){
      for(const a of [day.desayuno,day.almuerzo,day.cena,day.entretiempo]){
        if(!a) continue;
        for(const g of a.ingredientes){
          const s=findStock(items,g.nombre);
          const have = s && !s.agotado ? s.cantidad : 0;
          if(have < g.cantidad) add(g.nombre, g.cantidad-have, g.unidad, "Falta para el plan", s?.costo);
        }
      }
    }
    // b) agotado / por acabarse y reponer lo que vence pronto
    for(const it of items){
      if(it.agotado || it.cantidad<=0) add(it.nombre, it.referencia && it.referencia>0 ? it.referencia : 1, it.unidad, "Se está acabando", it.costo);
      else if(it.referencia && it.referencia>0 && it.cantidad/it.referencia<0.2) add(it.nombre, it.referencia-it.cantidad, it.unidad, "Se está acabando", it.costo);
      else if(adjustedDays(it)<=7 && it.vencimiento) add(it.nombre, it.referencia && it.referencia>0 ? it.referencia : it.cantidad, it.unidad, "Para completar 14 días", it.costo);
    }
    return [...map.values()];
  }
  const shoppingSuggestions = useMemo(()=>computeShoppingSuggestions(),[items,planDays]);
  const shoppingTotal = shopping.reduce((s,i)=>s+(i.costo||0)*i.cantidad,0);
  const hasAnyPrice = shopping.some(i=>(i.costo||0)>0) || settings.presupuesto>0;

  async function generateShopping(){
    const rows = computeShoppingSuggestions().filter(r=>!shopping.some(s=>s.nombre.toLowerCase()===r.nombre.toLowerCase() && s.motivo===r.motivo));
    if(!rows.length){ setShoppingResult({saved:0,remaining:0,error:null,reloadError:null}); setMessage("No hay nada nuevo que añadir: tu lista ya cubre lo que falta."); return; }
    setShoppingBusy(true); setShoppingResult(null);
    let saved=0; let error:string|null=null;
    try{ for(const row of rows){ await createShoppingRow(row); saved+=1; } }
    catch(e){ error = e instanceof Error ? e.message : String(e); }
    let reloadError:string|null=null;
    try{ await reloadShopping(); }catch(e){ reloadError = e instanceof Error ? e.message : String(e); }
    setShoppingResult({saved,remaining:rows.length-saved,error,reloadError});
    setShoppingBusy(false);
    if(!error) setMessage(`Lista generada: ${saved} ítem${saved===1?"":"s"} añadido${saved===1?"":"s"}.`);
  }
  async function clearShopping(){
    setShoppingBusy(true);
    try{
      for(const it of shopping){ if(it.id) await api("records.delete",{collection:"pantry_shopping",id:it.id}); }
      setShopping([]); setMessage("Lista de compras limpia.");
    }catch(e:any){ setMessage(e.message||"No se pudo limpiar la lista."); }
    setShoppingBusy(false);
  }
  async function toggleBought(it:ShoppingItem){
    const next={...it,comprado:!it.comprado};
    setShopping(p=>p.map(x=>x===it?next:x));
    if(it.id){ try{ await api("records.replace",{collection:"pantry_shopping",id:it.id,value:next}); }catch{ setMessage("Se marcó en pantalla, pero no se guardó."); } }
  }
  async function addShoppingToPantry(it:ShoppingItem){
    setSaving(true);
    try{
      const exists=findStock(items,it.nombre);
      if(exists) await updateItem({...exists,cantidad:Math.round((exists.cantidad+it.cantidad)*100)/100,agotado:false,referencia:Math.max(exists.referencia||0,exists.cantidad+it.cantidad)});
      else await createItem({nombre:it.nombre,cantidad:it.cantidad,unidad:it.unidad,categoria:"Otros",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:it.costo||0,referencia:it.cantidad});
      if(it.id){ try{ await api("records.delete",{collection:"pantry_shopping",id:it.id}); }catch{} }
      setShopping(p=>p.filter(x=>x!==it));
      setMessage(`${it.nombre} se sumó a la despensa.`);
    }catch(e:any){ setMessage(e.message||"No se pudo añadir a la despensa."); }
    setSaving(false);
  }

  async function doDiscount(scaled:{nombre:string;cantidad:number;unidad:string}[], cost:number){
    const updates:Item[]=[];
    for(const g of scaled){ const s=findStock(items,g.nombre); if(!s) continue; updates.push({...s,cantidad:Math.max(0,Math.round((s.cantidad-g.cantidad)*100)/100),agotado:s.cantidad-g.cantidad<=0}); }
    for(const u of updates){ if(u.id){ try{ await api("records.replace",{collection:"pantry_items",id:u.id,value:u}); }catch{} } }
    setItems(p=>p.map(x=>{ const u=updates.find(y=>y.nombre===x.nombre); return u||x; }));
    if(cost>0) await saveSettings({...settings,gastado:Math.round((settings.gastado+cost)*100)/100});
  }
  async function confirmCook(){
    if(!cookConfirm) return; const {recipe,personas}=cookConfirm;
    const scaled=scaledIngredients(recipe,personas);
    if(!scaled.every(g=>{ const s=findStock(items,g.nombre); return s && s.cantidad>=g.cantidad; })){ setMessage("Te falta algún ingrediente para esa cantidad de personas."); return; }
    setSaving(true); await doDiscount(scaled, recipeCost(recipe,personas)); setMessage(`¡Listo! Cocinaste ${recipe.nombre} para ${personas} personas y se descontaron los ingredientes.`);
    setSaving(false); setCookConfirm(null); setSelectedRecipe(null); setView("inventario");
  }
  async function confirmAssign(){
    if(!assignConfirm) return; const {day,momento,recipe,personas}=assignConfirm;
    const scaled=scaledIngredients(recipe,personas);
    if(!scaled.every(g=>{ const s=findStock(items,g.nombre); return s && s.cantidad>=g.cantidad; })){ setMessage("Te falta algún ingrediente para asignar esa receta."); return; }
    setSaving(true); await doDiscount(scaled, recipeCost(recipe,personas));
    const next=[...planDays]; const d={...next[day]}; const key=momentKey(momento); (d as any)[key]={receta:recipe.nombre,personas,ingredientes:scaled}; d.porMomento={...(d.porMomento||{}),[momento]:personas}; next[day]=d;
    await savePlan(next); setMessage(`${recipe.nombre} asignado al ${momento.toLowerCase()} del día ${day+1} para ${personas} personas. Los días siguientes se recalcularon.`);
    setSaving(false); setAssignConfirm(null); setPicker(null);
  }
  async function removeAssignment(dayIdx:number, momento:Momento){
    const d=planDays[dayIdx]; const key=momentKey(momento); const a=(d as any)[key] as PlanAssignment|null; if(!a) return;
    setSaving(true);
    const restored:Item[]=[];
    for(const g of a.ingredientes){ const s=findStock(items,g.nombre); if(s) restored.push({...s,cantidad:Math.round((s.cantidad+g.cantidad)*100)/100,agotado:false}); }
    for(const u of restored){ if(u.id){ try{ await api("records.replace",{collection:"pantry_items",id:u.id,value:u}); }catch{} } }
    setItems(p=>p.map(x=>{ const u=restored.find(y=>y.nombre===x.nombre); return u||x; }));
    const next=[...planDays]; const nd={...next[dayIdx]}; (nd as any)[key]=null; next[dayIdx]=nd; await savePlan(next);
    setSaving(false); setMessage(`${a.receta} quitado. Ingredientes devueltos a la despensa.`);
  }

  const tabs = [
    {id:"inventario",label:"Inventario",icon:Package},
    {id:"agregar",label:"Añadir comida",icon:Plus},
    {id:"plan",label:"Plan por días",icon:CalendarDays},
    {id:"recetas",label:"Recetas",icon:ChefHat},
    {id:"mis-recetas",label:"Mis Recetas",icon:UtensilsCrossed},
    {id:"compras",label:"Lista de Compras",icon:ShoppingBasket},
  ] as const;
  const momentoIcon = (m:Momento)=> m==="Desayuno"?Sunrise:m==="Almuerzo"?Sun:m==="Cena"?Moon:Cookie;
  const fmtDate = (iso:string)=>{ const d=new Date(iso+"T12:00:00"); return d.toLocaleDateString("es-PE",{weekday:"short",day:"numeric",month:"short"}); };
  const expiringLabel = (d:number)=> d<0?`vencido hace ${Math.abs(d)} días` : d===0?"vence hoy" : `vence en ${d} días`;

  return <div data-safe-area-inset-root style={{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)",minHeight:"100dvh",background:"var(--cream)"}} className="overflow-x-clip">
    <div className="mx-auto max-w-7xl px-3 sm:px-6 pb-10">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 py-5 sm:py-7">
        <div>
          <p className="text-xs font-bold tracking-[.2em] uppercase" style={{color:"var(--terra)"}}>Mi Despensa Inteligente</p>
          <h1 className="font-display text-[clamp(2rem,6vw,3.4rem)] leading-[1.02] font-bold mt-2">Cocina con lo que<br/>ya tienes en casa.</h1>
          <p className="small mt-3 max-w-xl">Organiza tu inventario, raciona por días y convierte lo guardado en comida real.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={saveAll} disabled={saving} className="bg-[#2f6b4f] text-white font-bold rounded-xl px-4 py-3 flex items-center gap-2"><Save size={18}/>{saving?"Guardando…":"Guardar cambios"}</button>
          <button onClick={()=>setLeaveOpen(true)} className="bg-white border font-bold rounded-xl px-4 py-3 flex items-center gap-2" style={{borderColor:"var(--line)"}}><LogOut size={18}/>Salir</button>
        </div>
      </header>

      <section className="card p-4 sm:p-5 mb-5" aria-label="Plan Fenómeno El Niño">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"><h2 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2"><CookingPot color="#c96f4a"/>Plan Fenómeno El Niño</h2><span className="self-start font-bold px-3 py-1 rounded-full text-white text-sm" style={{background:modeColor}}>{rationMode}</span></div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          {[
            {label:"Días cubiertos",value:`${settings.dias} días`,sub:"periodo del plan"},
            {label:"Personas de hoy",value:planDays[0]?.personas ?? settings.personas,sub:"puedes cambiarlo por día"},
            {label:"Días que alcanza",value:`≈ ${estimatedDays}`,sub:"con lo que queda hoy"},
            {label:"Presupuesto que queda",value:settings.presupuesto>0?`S/ ${fmt(Math.max(0,settings.presupuesto-settings.gastado))}`:"Sin presupuesto",sub:settings.presupuesto>0?`Usado S/ ${fmt(settings.gastado)} de S/ ${fmt(settings.presupuesto)}`:"Actívalo en el plan si quieres"},
          ].map(c=><div key={c.label} className="rounded-2xl bg-[#fff4e4] p-3"><p className="small">{c.label}</p><p className="font-display text-2xl font-bold mt-1 [overflow-wrap:anywhere]">{c.value}</p><p className="small mt-1">{c.sub}</p></div>)}
        </div>
        <p className="small mt-3">Hoy puedes cocinar <strong>{allRecipes.filter(recipePossible).length} de {allRecipes.length} recetas</strong> · {soonCount} por vencer pronto · {lowCount} se están acabando.</p>
      </section>

      {loading && <div className="card p-4 mb-4">Cargando tu despensa…</div>}
      {message && <div className="card p-3 mb-4 flex justify-between gap-3 bg-[#eaf5ec]"><span className="text-sm">{message}</span><button onClick={()=>setMessage("")} aria-label="Cerrar mensaje"><X size={18}/></button></div>}
      {dirty && <div className="card p-3 mb-4 bg-[#fff4e4] text-sm font-bold flex items-center gap-2"><AlertTriangle size={17}/> Tienes cambios sin guardar. Pulsa “Guardar cambios”.</div>}

      <nav className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-5" aria-label="Secciones">
        {tabs.map(t=><button key={t.id} onClick={()=>setView(t.id as any)} className={`chip whitespace-nowrap flex items-center gap-2 !px-4 !py-2.5 font-semibold ${view===t.id?"active":""}`}><t.icon size={17}/>{t.label}</button>)}
      </nav>

      {view==="inventario" && <section>
        <div className="flex flex-col lg:flex-row gap-3 mb-4">
          <div className="relative flex-1"><Search className="absolute left-3 top-3 text-gray-400" size={19}/><input className="field pl-10" placeholder="Buscar arroz, atún, lentejas…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
          <select className="field lg:w-48" value={cat} onChange={e=>setCat(e.target.value)}><option>Todas</option>{categories.map(c=><option key={c}>{c}</option>)}</select>
          <select className="field lg:w-52" value={storageFilter} onChange={e=>setStorageFilter(e.target.value)}><option>Todos los guardados</option>{storages.map(s=><option key={s}>{s}</option>)}</select>
          <label className="flex items-center gap-2 bg-white border rounded-xl px-3 py-2 text-sm" style={{borderColor:"var(--line)"}}><input type="checkbox" checked={onlySoon} onChange={e=>setOnlySoon(e.target.checked)}/> Por vencer pronto</label>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">{["Todas",...categories].map(c=><button key={c} onClick={()=>setCat(c)} className={`chip ${cat===c?"active":""}`}>{c}</button>)}</div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map(item=>{
            const d=adjustedDays(item); const expiring=d<=7;
            const low = !item.agotado && item.referencia && item.referencia>0 && item.cantidad/item.referencia<0.2;
            const expColor = d<0?"bg-red-100 text-red-800":d===0?"bg-orange-100 text-orange-800":d<=7?"bg-amber-100 text-amber-800":"bg-green-100 text-green-800";
            const expLabel = !item.vencimiento?"Sin fecha":d<0?"Vencido":d===0?"Vence hoy":`Vence en ${d} días`;
            return <article key={item.nombre} className="card p-4">
              <div className="flex justify-between gap-2"><div><span className="text-[11px] font-bold uppercase tracking-wide px-2 py-1 rounded-full bg-[#f8e2d3] text-[#8a3d24]">{item.categoria}</span><h2 className="font-display text-xl font-bold mt-2 [overflow-wrap:anywhere]">{item.nombre}</h2><p className="small mt-1">📍 {item.guardado||"Despensa seca"}{item.guardado==="Congelación"?" · dura más congelado":item.guardado==="A la intemperie"?" · aviso anticipado":""}</p></div><button onClick={()=>setConfirmDelete(item)} className="text-gray-400 hover:text-red-600" aria-label={`Eliminar ${item.nombre}`}><Trash2 size={18}/></button></div>
              <div className="flex items-end justify-between mt-4 gap-2"><div><p className="font-display text-3xl font-bold">{displayQty(item.cantidad,item.unidad)}</p><p className="small mt-1">{item.vencimiento?`Vence: ${item.vencimiento}`:"Sin fecha de vencimiento"}{item.costo?` · S/ ${fmt(item.costo)} / ${item.unidad}`:""}</p></div><span className={`text-xs font-bold px-2 py-1 rounded-full flex gap-1 items-center shrink-0 ${expColor}`}><AlertTriangle size={13}/> {expLabel}</span></div>
              {low && <p className="mt-2 text-xs font-bold bg-red-50 text-red-700 px-2 py-1 rounded-full inline-block">Se está acabando · menos del 20%</p>}
              {expiring && !item.agotado && item.vencimiento && <p className="small mt-2">Alerta inteligente según guardado: {item.guardado==="Congelación"?"se considera +30 días por congelación":item.guardado==="Refrigeración"?"se considera +3 días por refrigeración":item.guardado==="A la intemperie"?"se avisa 2 días antes por estar a la intemperie":""}</p>}
              <div className="flex items-center gap-2 mt-4">
                <button className="w-9 h-9 rounded-full border grid place-items-center bg-white" onClick={()=>updateItem({...item,cantidad:Math.max(0,Math.round((item.cantidad-.25)*100)/100),agotado:item.cantidad-.25<=0})} aria-label="Restar"><Minus size={16}/></button>
                <button className="w-9 h-9 rounded-full border grid place-items-center bg-white" onClick={()=>updateItem({...item,cantidad:Math.round((item.cantidad+.25)*100)/100,agotado:false})} aria-label="Sumar"><Plus size={16}/></button>
                <button onClick={()=>updateItem({...item,agotado:!item.agotado,cantidad:item.agotado?item.cantidad:0})} className={`ml-auto text-sm font-bold px-3 py-2 rounded-full ${item.agotado?"bg-gray-200":"bg-[#dceadd] text-[#2f6b4f]"}`}>{item.agotado?"Agotado":"Marcar agotado"}</button>
              </div>
            </article>
          })}
        </div>
        {!filtered.length && <p className="card p-6 text-center">No hay productos con ese filtro.</p>}
      </section>}

      {view==="agregar" && <section className="grid lg:grid-cols-[1fr_1.2fr] gap-4 items-start">
        <form className="card p-5" onSubmit={e=>{e.preventDefault(); if(!form.nombre.trim()){setMessage("Escribe el nombre del ingrediente.");return;} createItem({...form,nombre:form.nombre.trim(),referencia:form.cantidad}); setForm({nombre:"",cantidad:1,unidad:"kg",categoria:"Granos",vencimiento:"",agotado:false,guardado:"Despensa seca",costo:0,referencia:1});}}>
          <h2 className="font-display text-2xl font-bold">Añadir comida</h2><p className="small mt-1 mb-5">Agrega un ingrediente a tu inventario.</p>
          <label className="text-sm font-bold">Nombre</label><input className="field mt-1 mb-4" placeholder="Ej. Garbanzos" value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})}/>
          <div className="grid grid-cols-2 gap-3 mb-4"><div><label className="text-sm font-bold">Cantidad</label><input className="field mt-1" type="number" min="0" step="0.01" value={form.cantidad} onChange={e=>setForm({...form,cantidad:Number(e.target.value)})}/></div><div><label className="text-sm font-bold">Unidad</label><select className="field mt-1" value={form.unidad} onChange={e=>setForm({...form,unidad:e.target.value})}>{units.map(u=><option key={u}>{u}</option>)}</select></div></div>
          <label className="text-sm font-bold">Categoría</label><select className="field mt-1 mb-4" value={form.categoria} onChange={e=>setForm({...form,categoria:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select>
          <label className="text-sm font-bold">Dónde está guardado</label><select className="field mt-1 mb-4" value={form.guardado} onChange={e=>setForm({...form,guardado:e.target.value as StoragePlace})}>{storages.map(s=><option key={s}>{s}</option>)}</select>
          <label className="text-sm font-bold">Costo estimado por unidad (S/, opcional)</label><input className="field mt-1 mb-4" type="number" min="0" step="0.01" value={form.costo||""} placeholder="0" onChange={e=>setForm({...form,costo:Number(e.target.value)||0})}/>
          <label className="text-sm font-bold">Fecha de vencimiento</label><input className="field mt-1 mb-5" type="date" value={form.vencimiento} onChange={e=>setForm({...form,vencimiento:e.target.value})}/>
          <button disabled={saving} className="w-full bg-[#2f6b4f] text-white font-bold rounded-xl py-3">{saving?"Guardando…":"Guardar ingrediente"}</button>
          <p className="small mt-3">En la vista, 1000 g se muestra como 1 kg y 1000 ml como 1 L automáticamente.</p>
        </form>
        <div className="card p-5"><div className="flex items-center gap-2"><CookingPot color="#c96f4a"/><h2 className="font-display text-2xl font-bold">Cosas típicas de despensa</h2></div><p className="small mt-1 mb-4">Toca un producto para añadirlo rápido. Si ya existe, se sumará al inventario.</p><div className="flex flex-wrap gap-2">{quickFoods.map(q=>{ const exists=findStock(items,q.nombre); return <button key={q.nombre} onClick={()=>exists?updateItem({...exists,cantidad:exists.cantidad+q.cantidad,agotado:false,referencia:Math.max(exists.referencia||0,exists.cantidad+q.cantidad)}):createItem(q)} className="chip !py-2.5 hover:border-[#2f6b4f]">+ {q.nombre} · {q.cantidad} {q.unidad}</button>})}</div><div className="mt-5 p-4 rounded-2xl bg-[#fff4e4]"><p className="font-bold">Consejo de ración</p><p className="small mt-1">Añade primero los granos y enlatados: son los que más días te dan. Si algo va congelado, la alerta se ajusta y dura más.</p></div></div>
      </section>}

      {view==="plan" && <section>
        <div className="grid lg:grid-cols-[340px_1fr] gap-4 items-start">
          <div className="card p-5">
            <h2 className="font-display text-2xl font-bold">Plan por días</h2><p className="small mt-1 mb-5">Cada día puede tener distinto número de personas. Elige 7, 14 o 30 días.</p>
            <div className="flex gap-2 mb-5">{[7,14,30].map(d=><button key={d} onClick={()=>{ const nd=makePlanDays(d,settings.personas,planDays); savePlan(nd); saveSettings({...settings,dias:d}); }} className={`chip ${settings.dias===d?"active":""}`}>{d} días</button>)}</div>
            <label className="text-sm font-bold">Personas base</label>
            <div className="flex items-center gap-3 mt-2 mb-5"><button className="w-10 h-10 rounded-full border" onClick={()=>saveSettings({...settings,personas:Math.max(1,settings.personas-1)})}>−</button><strong className="text-xl w-12 text-center">{settings.personas}</strong><button className="w-10 h-10 rounded-full border" onClick={()=>saveSettings({...settings,personas:Math.min(30,settings.personas+1)})}>+</button></div>
            <div className="p-4 rounded-2xl bg-[#dceadd]"><p className="font-bold flex items-center gap-2"><Wallet size={17}/> Presupuesto (opcional)</p><label className="small">Presupuesto total para este periodo (S/)</label><input className="field mt-1" type="number" min="0" step="0.01" value={settings.presupuesto||""} placeholder="0 = sin presupuesto" onChange={e=>saveSettings({...settings,presupuesto:Number(e.target.value)||0})}/><p className="small mt-2">Usado: <strong>S/ {fmt(settings.gastado)}</strong> · Queda: <strong>S/ {fmt(Math.max(0,settings.presupuesto-settings.gastado))}</strong>{settings.presupuesto===0?" · Déjalo en 0 si no quieres usar presupuesto.":""}</p>{settings.presupuesto>0 && <div className="progress mt-2"><div style={{width:`${Math.min(100,settings.gastado/settings.presupuesto*100)}%`,background:"#2f6b4f"}}/></div>}</div>
            <button onClick={()=>setShowSuggestions(!showSuggestions)} className="mt-4 w-full bg-[#c96f4a] text-white font-bold rounded-xl py-3 flex items-center justify-center gap-2"><Sparkles size={18}/> Replanificar días siguientes</button>
            {showSuggestions && <div className="mt-4 p-4 rounded-2xl bg-[#fff4e4]"><p className="font-bold">Sugerencias económicas</p><p className="small mt-1">Si queda poco, elige estas recetas de consumo Bajo para los días restantes. El modo sugerido ahora es <strong>{rationMode}</strong>.</p><ul className="mt-3 space-y-2">{suggestions.map(s=><li key={s.nombre} className="flex justify-between gap-2 text-sm"><span>{s.nombre}</span><button className="font-bold text-[#2f6b4f]" onClick={()=>{setShowSuggestions(false); setView("recetas");}}>Ver →</button></li>)}</ul><p className="small mt-3">Consejo: reduce personas por día donde puedas y usa primero lo que vence pronto.</p></div>}
          </div>
          <div className="space-y-3">
            {planDays.map((day,idx)=>{ const st=dayStatus(idx); const applyVal = applyForDay[day.fecha] ?? day.personas; return <article key={day.fecha} className="card p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"><div><h3 className="font-bold text-lg capitalize">{fmtDate(day.fecha)}</h3><p className="small">Día {idx+1} · {day.fecha}</p></div><div className="flex items-center gap-2"><span className="font-bold px-3 py-1 rounded-full text-sm" style={{background:st.bg,color:st.color}}>{st.label}</span></div></div>
              <div className="flex flex-wrap items-center gap-2 mt-3 p-3 rounded-2xl bg-[#fff4e4]"><span className="text-sm font-bold">Poner todas las comidas de hoy para</span><div className="flex items-center gap-2"><button className="w-8 h-8 border rounded-full bg-white" onClick={()=>setApplyForDay(p=>({...p,[day.fecha]:Math.max(1,applyVal-1)}))} aria-label="Quitar una persona para todo el día">−</button><strong className="w-8 text-center">{applyVal}</strong><button className="w-8 h-8 border rounded-full bg-white" onClick={()=>setApplyForDay(p=>({...p,[day.fecha]:Math.min(30,applyVal+1)}))} aria-label="Añadir una persona para todo el día">+</button></div><span className="text-sm">personas</span><button onClick={()=>applyToWholeDay(idx,applyVal)} className="ml-auto bg-[#2f6b4f] text-white text-sm font-bold px-3 py-2 rounded-xl">Aplicar a todo el día</button></div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2 mt-4">{momentos.map(m=>{ const a=(day as any)[m.toLowerCase()] as PlanAssignment|null; const Icon=momentoIcon(m); const blockPersonas = a ? a.personas : getBlockPersonas(day,m); const found = a ? allRecipes.find(r=>r.nombre===a.receta) : null; const blockCost = found ? recipeCost(found, blockPersonas) : 0; const blockKg = a ? a.ingredientes.reduce((s,g)=>s+toKg(g.cantidad,g.unidad),0) : 0; return <div key={m} className="border rounded-2xl p-3" style={{borderColor:"var(--line)"}}><p className="font-bold text-sm flex items-center gap-1"><Icon size={15}/>{m}</p><div className="flex items-center gap-2 mt-2"><span className="text-xs font-bold">Para</span><button className="w-7 h-7 border rounded-full bg-white text-sm" onClick={()=>setBlockPersonas(idx,m,blockPersonas-1)} aria-label={`Quitar una persona en ${m}`}>−</button><strong className="text-sm w-6 text-center">{blockPersonas}</strong><button className="w-7 h-7 border rounded-full bg-white text-sm" onClick={()=>setBlockPersonas(idx,m,blockPersonas+1)} aria-label={`Añadir una persona en ${m}`}>+</button><span className="text-xs">personas</span></div>{a ? <><p className="font-bold mt-2 [overflow-wrap:anywhere]">{a.receta}</p><p className="small">Para {a.personas} personas · Consumo {fmt(blockKg)} kg aprox.{blockCost>0?` · S/ ${fmt(blockCost)}`:""}</p><div className="flex gap-2 mt-2"><button onClick={()=>removeAssignment(idx,m)} className="text-xs font-bold text-red-600">Quitar · devolver</button></div></> : <><p className="small mt-2">Para {blockPersonas} personas · sin receta todavía</p><button onClick={()=>{ setPickerOnlySoon(false); setPicker({day:idx,momento:m}); }} className="mt-2 w-full border rounded-xl py-2 text-sm font-bold">+ Elegir receta</button></>}</div>})}</div>
            </article>})}
          </div>
        </div>
      </section>}

      {view==="recetas" && <section>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 mb-4"><div><h2 className="font-display text-2xl font-bold flex items-center gap-2"><Globe size={22} color="#c96f4a"/> ¿Qué puedes cocinar?</h2><p className="small">Recetas de todo el mundo, preferible sin picante. Cada una indica su momento, consumo y si es económica.</p></div><label className="flex items-center gap-2 bg-white border px-3 py-2 rounded-xl text-sm" style={{borderColor:"var(--line)"}}><input type="checkbox" checked={onlyPossible} onChange={e=>setOnlyPossible(e.target.checked)}/> Solo lo que puedo cocinar hoy</label></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2 mb-4">
          <select className="field" value={recipeMoment} onChange={e=>setRecipeMoment(e.target.value)}><option>Todos</option>{momentos.map(m=><option key={m}>{m}</option>)}</select>
          <select className="field" value={recipeCocina} onChange={e=>setRecipeCocina(e.target.value)}><option>Todas</option>{cocinas.map(c=><option key={c}>{c}</option>)}</select>
          <label className="flex items-center gap-2 bg-white border px-3 py-2 rounded-xl text-sm" style={{borderColor:"var(--line)"}}><input type="checkbox" checked={onlyEconomica} onChange={e=>setOnlyEconomica(e.target.checked)}/> Solo económicas</label>
          <label className="flex items-center gap-2 bg-white border px-3 py-2 rounded-xl text-sm" style={{borderColor:"var(--line)"}}><input type="checkbox" checked={onlyNoPicante} onChange={e=>setOnlyNoPicante(e.target.checked)}/> Sin picante</label>
          <button onClick={()=>{setOnlyPossible(true); const first=allRecipes.find(recipePossible); if(first) setSelectedRecipe(first); else setMessage("Hoy no hay una receta completa. Revisa el inventario o el plan.");}} className="bg-[#c96f4a] text-white font-bold rounded-xl px-4 py-2 flex items-center justify-center gap-2"><Sparkles size={18}/> ¿Qué puedo cocinar hoy?</button>
        </div>
        <label className="flex items-center gap-2 bg-white border px-3 py-2 rounded-xl text-sm mb-4 w-fit" style={{borderColor:"var(--line)"}}><input type="checkbox" checked={onlyExpiringRecipes} onChange={e=>setOnlyExpiringRecipes(e.target.checked)}/> <Flame size={15} color="#c94a3c"/> Solo recetas con ingredientes por vencer</label>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">{visibleRecipes.map(r=>{ const ok=recipePossible(r); const exp=expiringIngredients(r); return <article key={r.nombre} className="card p-5 flex flex-col"><div className="flex flex-wrap justify-between gap-2"><span className={`text-xs font-bold px-2 py-1 rounded-full ${ok?"bg-[#dceadd] text-[#2f6b4f]":"bg-amber-100 text-amber-800"}`}>{ok?"Puedes cocinarla":"Te faltan ingredientes"}</span><span className="small flex items-center gap-1"><Clock size={14}/>{r.tiempo}</span></div><h3 className="font-display text-2xl font-bold mt-3 [overflow-wrap:anywhere]">{r.nombre}</h3>{r.mia && <span className="mt-2 w-fit text-xs font-bold px-2 py-1 rounded-full bg-[#2f6b4f] text-white">Mía</span>}{exp.length>0 && <p className="mt-2 text-xs font-bold bg-orange-100 text-red-700 px-2 py-1.5 rounded-full inline-flex gap-1 items-center"><Flame size={13}/> ¡Usar pronto! Tiene ingredientes por vencer</p>}<p className="small mt-2 flex flex-wrap gap-1"><span className="bg-[#f8e2d3] px-2 py-0.5 rounded-full font-bold text-[#8a3d24]">{r.cocina}</span><span className="bg-gray-100 px-2 py-0.5 rounded-full">{r.momento}</span><span className="bg-gray-100 px-2 py-0.5 rounded-full">Consumo {r.consumo}</span>{r.economica && <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-bold">Económica / Rendidora</span>}<span className="bg-green-50 text-green-800 px-2 py-0.5 rounded-full">Sin picante</span></p><p className="small mt-2">{r.porciones} porciones base · {r.nivel} · Costo aprox. S/ {fmt(recipeCost(r,r.porciones))}</p><ul className="mt-4 space-y-1">{r.ingredientes.map(g=>{ const s=findStock(items,g.nombre); return <li key={g.nombre} className="text-sm flex justify-between gap-2"><span>{g.nombre}</span><span className={s&&s.cantidad>=g.cantidad?"text-green-700 font-bold":"text-red-600"}>{displayQty(g.cantidad,g.unidad)} {s?`· tienes ${displayQty(s.cantidad,s.unidad)}`:"· no tienes"}</span></li>})}</ul><p className="small mt-3">{r.nota}</p><div className="flex gap-2 mt-auto pt-4"><button onClick={()=>setSelectedRecipe(r)} className="font-bold text-[#2f6b4f] text-left">Ver pasos →</button><button onClick={()=>setCookConfirm({recipe:r,personas:planDays[0]?.personas||settings.personas})} className="ml-auto bg-[#2f6b4f] text-white text-sm font-bold px-3 py-2 rounded-xl">Cocinar</button></div></article>})}</div>
        {!visibleRecipes.length && <p className="card p-6 text-center mt-3">No hay recetas con esos filtros.</p>}
      </section>}

      {view==="mis-recetas" && <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4"><div><h2 className="font-display text-2xl font-bold flex items-center gap-2"><UtensilsCrossed size={22} color="#c96f4a"/> Mis Recetas</h2><p className="small">Tus recetas guardadas. Se usan en el plan igual que las pre-cargadas y también descuentan del inventario.</p></div><button onClick={startNewRecipe} className="bg-[#c96f4a] text-white font-bold rounded-xl px-4 py-3 flex items-center gap-2"><Plus size={18}/> Crear mi receta</button></div>
        {recipeFormOpen && <form onSubmit={saveMyRecipe} className="card p-5 mb-4">
          <h3 className="font-display text-xl font-bold">{recipeForm.id?"Editar mi receta":"Crear mi receta"}</h3>
          <div className="grid sm:grid-cols-2 gap-3 mt-4"><div><label className="text-sm font-bold">Nombre</label><input className="field mt-1" placeholder="Ej. Sopa de mi casa" value={recipeForm.nombre} onChange={e=>setRecipeForm({...recipeForm,nombre:e.target.value})}/></div><div><label className="text-sm font-bold">Tipo de cocina</label><select className="field mt-1" value={recipeForm.cocina} onChange={e=>setRecipeForm({...recipeForm,cocina:e.target.value})}>{cocinasPropias.map(c=><option key={c}>{c}</option>)}</select></div><div><label className="text-sm font-bold">Momento</label><select className="field mt-1" value={recipeForm.momento} onChange={e=>setRecipeForm({...recipeForm,momento:e.target.value as Momento})}>{momentos.map(m=><option key={m}>{m}</option>)}</select></div><div><label className="text-sm font-bold">Porciones base</label><input className="field mt-1" type="number" min="1" max="30" value={recipeForm.porciones} onChange={e=>setRecipeForm({...recipeForm,porciones:Number(e.target.value)})}/></div><div><label className="text-sm font-bold">Tiempo</label><input className="field mt-1" placeholder="Ej. 20 min" value={recipeForm.tiempo} onChange={e=>setRecipeForm({...recipeForm,tiempo:e.target.value})}/></div><div><label className="text-sm font-bold">Nivel</label><select className="field mt-1" value={recipeForm.nivel} onChange={e=>setRecipeForm({...recipeForm,nivel:e.target.value})}>{["Fácil","Media","Difícil"].map(n=><option key={n}>{n}</option>)}</select></div></div>
          <label className="flex items-center gap-2 mt-3 text-sm font-bold"><input type="checkbox" checked={recipeForm.economica} onChange={e=>setRecipeForm({...recipeForm,economica:e.target.checked})}/> Económica / Rendidora</label>
          <label className="text-sm font-bold block mt-4">Nota (opcional)</label><input className="field mt-1" placeholder="Ej. Rinde y gusta a todos" value={recipeForm.nota} onChange={e=>setRecipeForm({...recipeForm,nota:e.target.value})}/>
          <h4 className="font-bold mt-5">Lista de ingredientes propia</h4><p className="small">Añade ingrediente por ingrediente: elige uno del inventario o escribe uno nuevo.</p>
          <div className="grid sm:grid-cols-[1fr_130px_110px_auto] gap-2 mt-2"><select className="field" value={ingPick} onChange={e=>setIngPick(e.target.value)}><option value="">Elige del inventario…</option>{items.map(i=><option key={i.nombre} value={i.nombre}>{i.nombre} · tienes {displayQty(i.cantidad,i.unidad)}</option>)}<option value="__nuevo__">Escribir uno nuevo…</option></select><input className="field" type="number" min="0.01" step="0.01" value={ingQty} onChange={e=>setIngQty(Number(e.target.value))} aria-label="Cantidad del ingrediente"/><select className="field" value={ingUnit} onChange={e=>setIngUnit(e.target.value)}>{units.map(u=><option key={u}>{u}</option>)}</select><button type="button" onClick={addRecipeIngredient} className="bg-[#2f6b4f] text-white font-bold rounded-xl px-4 py-2">Añadir</button></div>
          {ingPick==="__nuevo__" && <input className="field mt-2" placeholder="Nombre del ingrediente nuevo" value={ingCustom} onChange={e=>setIngCustom(e.target.value)}/>} 
          <ul className="mt-3 space-y-1">{recipeForm.ingredientes.map((g,idx)=><li key={idx} className="flex justify-between gap-2 text-sm border-b pb-2"><span>{g.nombre} · {displayQty(g.cantidad,g.unidad)}</span><button type="button" onClick={()=>setRecipeForm(f=>({...f,ingredientes:f.ingredientes.filter((_,i)=>i!==idx)}))} className="text-red-600 font-bold">Quitar</button></li>)}</ul>
          <label className="text-sm font-bold block mt-4">Pasos (un paso por línea)</label><textarea className="field mt-1 min-h-[120px]" placeholder={"1. …\n2. …"} value={recipeForm.pasosText} onChange={e=>setRecipeForm({...recipeForm,pasosText:e.target.value})}/>
          <div className="flex gap-2 mt-4"><button type="submit" disabled={saving} className="bg-[#2f6b4f] text-white font-bold rounded-xl px-5 py-3">{saving?"Guardando…":"Guardar mi receta"}</button><button type="button" onClick={()=>setRecipeFormOpen(false)} className="border rounded-xl px-5 py-3 font-bold">Cancelar</button></div>
        </form>}
        {!myRecipes.length && !recipeFormOpen && <p className="card p-6 text-center">Todavía no tienes recetas propias. Crea la primera con “Crear mi receta”.</p>}
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">{myRecipes.map(r=>{ const exp=expiringIngredients(r); return <article key={r.id||r.nombre} className="card p-5 flex flex-col"><div className="flex justify-between gap-2"><span className="text-xs font-bold px-2 py-1 rounded-full bg-[#2f6b4f] text-white">Mía</span><span className="small flex items-center gap-1"><Clock size={14}/>{r.tiempo}</span></div><h3 className="font-display text-2xl font-bold mt-3 [overflow-wrap:anywhere]">{r.nombre}</h3>{exp.length>0 && <p className="mt-2 text-xs font-bold bg-orange-100 text-red-700 px-2 py-1.5 rounded-full inline-flex gap-1 items-center"><Flame size={13}/> ¡Usar pronto! Tiene ingredientes por vencer</p>}<p className="small mt-2">{r.cocina} · {r.momento} · {r.porciones} porciones base · {r.nivel} · Sin picante</p><ul className="mt-3 space-y-1">{r.ingredientes.map(g=><li key={g.nombre} className="text-sm flex justify-between gap-2"><span>{g.nombre}</span><span>{displayQty(g.cantidad,g.unidad)}</span></li>)}</ul><p className="small mt-2">{r.nota}</p><div className="flex gap-2 mt-auto pt-4"><button onClick={()=>setSelectedRecipe(r)} className="font-bold text-[#2f6b4f]">Ver pasos →</button><button onClick={()=>startEditRecipe(r)} className="ml-auto border font-bold px-3 py-2 rounded-xl flex items-center gap-1 text-sm"><Pencil size={15}/> Editar</button><button onClick={()=>setConfirmDeleteRecipe(r)} className="border font-bold px-3 py-2 rounded-xl flex items-center gap-1 text-sm text-red-600"><Trash2 size={15}/> Eliminar</button></div></article>})}</div>
      </section>}

      {view==="compras" && <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4"><div><h2 className="font-display text-2xl font-bold flex items-center gap-2"><ShoppingBasket size={22} color="#c96f4a"/> Lista de Compras</h2><p className="small">Se genera con lo que falta para tu plan y con lo que se está acabando o vence pronto.</p></div><div className="flex flex-wrap gap-2"><button onClick={generateShopping} disabled={shoppingBusy} className="bg-[#2f6b4f] text-white font-bold rounded-xl px-4 py-3">{shoppingBusy?"Generando…":"Generar lista según mi plan"}</button><button onClick={clearShopping} disabled={shoppingBusy||!shopping.length} className="border font-bold rounded-xl px-4 py-3">Limpiar lista</button></div></div>
        {shoppingResult && <div className="card p-3 mb-4 text-sm"><strong>Guardados: {shoppingResult.saved}</strong> · Quedan sin guardar: {shoppingResult.remaining}{shoppingResult.error && <span className="text-red-600 block">Error: {shoppingResult.error}</span>}{shoppingResult.reloadError && <span className="text-red-600 block">Error al recargar: {shoppingResult.reloadError}</span>}</div>}
        <div className="card p-4 mb-4"><p className="font-bold flex items-center gap-2"><ListChecks size={18}/> Vista previa de lo que falta</p><p className="small mt-1">{shoppingSuggestions.length?`Hay ${shoppingSuggestions.length} sugerencia${shoppingSuggestions.length===1?"":"s"} lista${shoppingSuggestions.length===1?"":"s"} para generar.`:"Por ahora no falta nada para tu plan ni hay productos por acabarse."}</p>{shoppingSuggestions.length>0 && <ul className="mt-2 space-y-1">{shoppingSuggestions.slice(0,5).map(s=><li key={s.nombre+s.motivo} className="text-sm flex justify-between gap-2"><span>{s.nombre}</span><span>{displayQty(s.cantidad,s.unidad)} · {s.motivo}</span></li>)}</ul>}</div>
        {!shopping.length && <p className="card p-6 text-center">Tu lista está vacía. Pulsa “Generar lista según mi plan”.</p>}
        <div className="space-y-2">{shopping.map(it=><article key={it.id||it.nombre+it.motivo} className="card p-4 flex flex-col sm:flex-row sm:items-center gap-3"><label className="flex items-center gap-3 flex-1"><input type="checkbox" checked={it.comprado} onChange={()=>toggleBought(it)} className="w-5 h-5"/><span className={it.comprado?"line-through text-gray-500":""}><strong className="[overflow-wrap:anywhere]">{it.nombre}</strong> · {displayQty(it.cantidad,it.unidad)}</span></label><span className="text-xs font-bold px-2 py-1 rounded-full bg-amber-100 text-amber-800 w-fit">{it.motivo}</span>{hasAnyPrice && <span className="text-sm font-bold">{(it.costo||0)>0?`S/ ${fmt((it.costo||0)*it.cantidad)}`:"Sin precio"}</span>}{it.comprado && <button onClick={()=>addShoppingToPantry(it)} disabled={saving} className="bg-[#2f6b4f] text-white font-bold px-4 py-2 rounded-xl text-sm">Añadir a despensa</button>}</article>)}</div>
        {!!shopping.length && <div className="card p-4 mt-4 flex flex-col sm:flex-row justify-between gap-2"><span className="font-bold">{shopping.filter(i=>i.comprado).length} de {shopping.length} comprados</span>{hasAnyPrice ? <span className="font-bold">Total estimado: S/ {fmt(shoppingTotal)}</span> : <span className="small">Sin precios: añade costos en el inventario para ver el total estimado.</span>}</div>}
      </section>}

      <footer className="mt-8 text-center small">Tu despensa se guarda para que puedas volver a consultarla. Capacidad compartida: hasta 1,000 registros. Si cierras la pestaña sin guardar, el navegador te avisará.</footer>
    </div>

    {selectedRecipe && <div className="fixed inset-0 overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] bg-black/50 z-50" role="dialog" aria-modal="true"><div className="min-h-full flex items-center justify-center p-3 sm:p-6"><div className="card w-full max-w-2xl p-5 sm:p-7"><div className="flex justify-between gap-3"><div><h2 className="font-display text-3xl font-bold [overflow-wrap:anywhere]">{selectedRecipe.nombre}</h2><p className="small mt-1">{selectedRecipe.tiempo} · {selectedRecipe.porciones} porciones · {selectedRecipe.nivel} · {selectedRecipe.cocina} · {selectedRecipe.momento} · Consumo {selectedRecipe.consumo} · Sin picante</p>{selectedRecipe.mia && <span className="mt-2 inline-block text-xs font-bold px-2 py-1 rounded-full bg-[#2f6b4f] text-white">Mía</span>}</div><button onClick={()=>setSelectedRecipe(null)} aria-label="Cerrar receta" className="h-9 w-9 grid place-items-center rounded-full bg-gray-100 shrink-0"><X/></button></div>{(()=>{ const exp=expiringIngredients(selectedRecipe); return exp.length>0 ? <div className="mt-4 p-3 rounded-2xl bg-orange-50 border border-orange-200"><p className="font-bold text-sm text-red-700 flex items-center gap-1"><Flame size={16}/> ¡Usar pronto! Tiene ingredientes por vencer</p><ul className="mt-2 space-y-1">{exp.map(e=><li key={e.nombre} className="text-sm">• {e.nombre} · {expiringLabel(e.dias)} · tienes {displayQty(e.cantidad,e.unidad)}</li>)}</ul></div> : null; })()}<h3 className="font-bold mt-6">Ingredientes</h3><ul className="mt-2 space-y-1">{selectedRecipe.ingredientes.map(g=><li key={g.nombre} className="flex justify-between border-b pb-2 text-sm"><span>{g.nombre}</span><strong>{displayQty(g.cantidad,g.unidad)}</strong></li>)}</ul><h3 className="font-bold mt-5">Pasos</h3><ol className="mt-2 space-y-3">{selectedRecipe.pasos.map((p,i)=><li key={i} className="flex gap-3 text-sm"><span className="w-6 h-6 shrink-0 rounded-full bg-[#2f6b4f] text-white grid place-items-center text-xs font-bold">{i+1}</span><span className="[overflow-wrap:anywhere]">{p}</span></li>)}</ol><p className="small mt-4">{selectedRecipe.nota}</p><button disabled={saving||!recipePossible(selectedRecipe)} onClick={()=>setCookConfirm({recipe:selectedRecipe,personas:planDays[0]?.personas||settings.personas})} className="mt-6 w-full bg-[#c96f4a] text-white font-bold rounded-xl py-3 flex items-center justify-center gap-2"><CookingPot size={19}/>{recipePossible(selectedRecipe)?"Cocinar · elegir personas":"Te faltan ingredientes"}</button></div></div></div>}

    {picker && <div className="fixed inset-0 overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] bg-black/50 z-50"><div className="min-h-full flex items-center justify-center p-3 sm:p-6"><div className="card w-full max-w-2xl p-5 sm:p-6"><div className="flex justify-between gap-3"><div><h2 className="font-display text-2xl font-bold">Elige para {picker.momento.toLowerCase()}</h2><p className="small">Día {picker.day+1} · {planDays[picker.day]?.fecha} · Para {getBlockPersonas(planDays[picker.day],picker.momento)} personas</p></div><button onClick={()=>setPicker(null)} aria-label="Cerrar" className="h-9 w-9 grid place-items-center rounded-full bg-gray-100"><X/></button></div><label className="flex items-center gap-2 mt-4 bg-orange-50 border border-orange-200 px-3 py-2 rounded-xl text-sm font-bold text-red-700"><input type="checkbox" checked={pickerOnlySoon} onChange={e=>setPickerOnlySoon(e.target.checked)}/> <Flame size={15}/> Usar lo que vence pronto</label><div className="mt-4 space-y-2">{allRecipes.filter(r=>r.momento===picker.momento).filter(r=>!pickerOnlySoon||hasExpiring(r)).sort((a,b)=>Number(hasExpiring(b))-Number(hasExpiring(a))).map(r=>{ const ok=recipePossible(r); const exp=expiringIngredients(r); return <button key={r.nombre} onClick={()=>{ setAssignConfirm({day:picker.day,momento:picker.momento,recipe:r,personas:getBlockPersonas(planDays[picker.day],picker.momento)}); }} className="w-full text-left border rounded-2xl p-3 flex justify-between gap-2 hover:border-[#2f6b4f]" style={{borderColor:"var(--line)"}}><span><strong className="[overflow-wrap:anywhere]">{r.nombre}</strong><span className="small block">{r.cocina} · Consumo {r.consumo} · {r.economica?"Económica":""} · Sin picante · {r.tiempo}</span>{r.mia && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#2f6b4f] text-white inline-block mt-1">Mía</span>}{exp.length>0 && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-100 text-red-700 inline-block mt-1 ml-1">¡Usar pronto! Por vencer</span>}</span><span className={`text-xs font-bold px-2 py-1 rounded-full h-fit ${ok?"bg-[#dceadd] text-[#2f6b4f]":"bg-amber-100 text-amber-800"}`}>{ok?"Alcanza":"Falta algo"}</span></button>})}</div>{pickerOnlySoon && !allRecipes.filter(r=>r.momento===picker.momento).some(hasExpiring) && <p className="small mt-3">Ninguna receta de este momento tiene ingredientes por vencer.</p>}</div></div></div>}

    {assignConfirm && <div className="fixed inset-0 overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] bg-black/50 z-50"><div className="min-h-full flex items-center justify-center p-4"><div className="card p-6 max-w-md w-full"><h2 className="font-display text-2xl font-bold [overflow-wrap:anywhere]">¿Cocinar {assignConfirm.recipe.nombre}?</h2><p className="small mt-1">Se descontará del inventario y se asignará al {assignConfirm.momento.toLowerCase()} del día {assignConfirm.day+1}. Los días siguientes se recalcularán.</p><label className="text-sm font-bold block mt-4">¿Para cuántas personas se cocinará?</label><div className="flex items-center gap-3 mt-2"><button className="w-10 h-10 rounded-full border" onClick={()=>setAssignConfirm({...assignConfirm,personas:Math.max(1,assignConfirm.personas-1)})}>−</button><strong className="text-xl w-12 text-center">{assignConfirm.personas}</strong><button className="w-10 h-10 rounded-full border" onClick={()=>setAssignConfirm({...assignConfirm,personas:Math.min(30,assignConfirm.personas+1)})}>+</button></div><p className="small mt-2">Si la receta base es para {assignConfirm.recipe.porciones} y se cocina para {assignConfirm.personas}, se descuenta {fmt(assignConfirm.personas/assignConfirm.recipe.porciones)}x.</p><ul className="mt-4 space-y-1">{scaledIngredients(assignConfirm.recipe,assignConfirm.personas).map(g=>{ const s=findStock(items,g.nombre); return <li key={g.nombre} className="flex justify-between text-sm"><span>{g.nombre}</span><span className={s&&s.cantidad>=g.cantidad?"text-green-700 font-bold":"text-red-600"}>{displayQty(g.cantidad,g.unidad)} {s?`· tienes ${displayQty(s.cantidad,s.unidad)}`:"· no tienes"}</span></li>})}</ul><p className="small mt-3">Costo estimado: S/ {fmt(recipeCost(assignConfirm.recipe,assignConfirm.personas))}</p><div className="grid grid-cols-2 gap-2 mt-5"><button onClick={()=>setAssignConfirm(null)} className="border rounded-xl py-3 font-bold">Cancelar</button><button disabled={saving} onClick={confirmAssign} className="bg-[#2f6b4f] text-white rounded-xl py-3 font-bold">Confirmar y descontar</button></div></div></div></div>}

    {cookConfirm && <div className="fixed inset-0 overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] bg-black/50 z-50"><div className="min-h-full flex items-center justify-center p-4"><div className="card p-6 max-w-md w-full"><h2 className="font-display text-2xl font-bold [overflow-wrap:anywhere]">¿Cocinar {cookConfirm.recipe.nombre}?</h2><p className="small mt-1">El descuento será proporcional a las personas.</p><label className="text-sm font-bold block mt-4">¿Para cuántas personas se cocinará ese día?</label><div className="flex items-center gap-3 mt-2"><button className="w-10 h-10 rounded-full border" onClick={()=>setCookConfirm({...cookConfirm,personas:Math.max(1,cookConfirm.personas-1)})}>−</button><strong className="text-xl w-12 text-center">{cookConfirm.personas}</strong><button className="w-10 h-10 rounded-full border" onClick={()=>setCookConfirm({...cookConfirm,personas:Math.min(30,cookConfirm.personas+1)})}>+</button></div><p className="small mt-2">Si la receta base es para {cookConfirm.recipe.porciones} y se cocina para {cookConfirm.personas}, se descuenta {fmt(cookConfirm.personas/cookConfirm.recipe.porciones)}x.</p><ul className="mt-4 space-y-1">{scaledIngredients(cookConfirm.recipe,cookConfirm.personas).map(g=>{ const s=findStock(items,g.nombre); return <li key={g.nombre} className="flex justify-between text-sm"><span>{g.nombre}</span><span className={s&&s.cantidad>=g.cantidad?"text-green-700 font-bold":"text-red-600"}>{displayQty(g.cantidad,g.unidad)} {s?`· tienes ${displayQty(s.cantidad,s.unidad)}`:"· no tienes"}</span></li>})}</ul><p className="small mt-3">Costo estimado: S/ {fmt(recipeCost(cookConfirm.recipe,cookConfirm.personas))}</p><div className="grid grid-cols-2 gap-2 mt-5"><button onClick={()=>setCookConfirm(null)} className="border rounded-xl py-3 font-bold">Cancelar</button><button disabled={saving} onClick={confirmCook} className="bg-[#c96f4a] text-white rounded-xl py-3 font-bold">Confirmar y descontar</button></div></div></div></div>}

    {confirmDelete && <div className="fixed inset-0 overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] bg-black/50 z-50"><div className="min-h-full flex items-center justify-center p-4"><div className="card p-6 max-w-sm w-full"><div className="flex gap-2 items-center"><CheckCircle2 color="#c94a3c"/><h2 className="font-bold text-lg [overflow-wrap:anywhere]">¿Eliminar {confirmDelete.nombre}?</h2></div><p className="small mt-2">Se quitará del inventario.</p><div className="grid grid-cols-2 gap-2 mt-5"><button onClick={()=>setConfirmDelete(null)} className="border rounded-xl py-3 font-bold">Cancelar</button><button onClick={()=>deleteItem(confirmDelete)} className="bg-[#c94a3c] text-white rounded-xl py-3 font-bold">Eliminar</button></div></div></div></div>}

    {confirmDeleteRecipe && <div className="fixed inset-0 overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] bg-black/50 z-50"><div className="min-h-full flex items-center justify-center p-4"><div className="card p-6 max-w-sm w-full"><div className="flex gap-2 items-center"><CheckCircle2 color="#c94a3c"/><h2 className="font-bold text-lg [overflow-wrap:anywhere]">¿Eliminar tu receta “{confirmDeleteRecipe.nombre}”?</h2></div><p className="small mt-2">Se quitará de Mis Recetas.</p><div className="grid grid-cols-2 gap-2 mt-5"><button onClick={()=>setConfirmDeleteRecipe(null)} className="border rounded-xl py-3 font-bold">Cancelar</button><button onClick={()=>deleteMyRecipe(confirmDeleteRecipe)} className="bg-[#c94a3c] text-white rounded-xl py-3 font-bold">Eliminar</button></div></div></div></div>}

    {leaveOpen && <div className="fixed inset-0 overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] bg-black/50 z-50"><div className="min-h-full flex items-center justify-center p-4"><div className="card p-6 max-w-md w-full"><h2 className="font-display text-2xl font-bold">¿Quieres guardar los cambios antes de salir?</h2><p className="small mt-2">Tus datos se guardan en la base de datos de la app. Si sales sin guardar, puedes perder los últimos cambios.</p><div className="grid gap-2 mt-5"><button onClick={async()=>{ await saveAll(); setLeaveOpen(false); }} className="bg-[#2f6b4f] text-white rounded-xl py-3 font-bold">Guardar</button><button onClick={()=>{ setLeaveOpen(false); setMessage("Saliste sin guardar. Puedes cerrar esta pestaña cuando quieras."); }} className="border rounded-xl py-3 font-bold">Salir sin guardar</button><button onClick={()=>setLeaveOpen(false)} className="border rounded-xl py-3 font-bold">Cancelar</button></div></div></div></div>}
  </div>;
}
