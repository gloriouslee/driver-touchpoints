import { useState } from "react";
import { money, profiles, vehicles } from "../../data/showcase";
import { Choices, Result } from "./Controls";
import { completeDrive } from "../../data/marketing";
import { EmailConversation } from "./Conversation";
import Service from "./Service";

export default function Simulator({ scene, data, update, go, car, total, ces }) {
  const [phase, setPhase] = useState(0);
  const [choice, setChoice] = useState("");
  const [headline, accessory, price, reason] = profiles[data.profile];
  const select = (label, key, options, reset = {}) => <Choices label={label} options={options} value={data[key]}
    select={value => update({ ...reset, [key]: value })} />;
  const action = (label, changes) => <button className="primary" onClick={() => update(changes)}>{label}</button>;
  const { id } = scene;
  switch (id) {
    case "ads": return <>
      <p className="bubble">What should I consider when choosing an EV?</p>
      <p>Compare rear seat space, charging options and range on your usual routes.</p>
      <div className="answer"><small>Sponsored · Aurora Motors</small><h3>{headline}</h3>
        <p>Explore the Aurora E5 from $34,900.</p></div>
      <button className="primary" onClick={() => { update({ source: "Sponsored visit" }); go("site"); }}>Visit the showroom</button>
    </>;
    case "site": return <>
      {select("Preview an audience", "profile", Object.keys(profiles))}
      <div className="answer"><small>Aurora Motors · {data.profile}</small><h3>{headline}</h3><p>{reason}</p></div>
      <label><input type="checkbox" checked={!!data.consent} onChange={e => update({ consent: e.target.checked })} /> Use this preference for recommendations</label>
      <button className="primary" onClick={() => go("intent")}>Ask ON.X for a shortlist</button>
    </>;
    case "intent": return <>
      <p className="bubble">Help me choose a family EV.</p>
      <Choices label="ON.X · What matters most to you?" options={["Lower price", "Longer range", "Maximum range"]} value={choice}
        select={value => {
          setChoice(value);
          const model = ["Lower price", "Longer range", "Maximum range"].indexOf(value);
          update({ model, budget: Math.max(data.budget, Math.ceil(vehicles[model].price / 500) * 500) });
        }} />
      {choice && <>
        <Result>Try the {car.name}. It offers {car.range} km of range at {money(car.price)}.</Result>
        <button className="primary" onClick={() => go("advisor")}>Compare all three models</button>
      </>}
    </>;
    case "advisor": {
      const unit = ces ? " mi" : " km";
      const range = km => ces ? Math.round(km / 1.609344) : km;
      const values = [400,450,500];
      const ranges = values.map(value => range(value) + unit);
      const filter = ces ? ranges[values.indexOf(data.minimum || 400)] : choice || ranges[0];
      return <>
      <label>My budget · {money(data.budget)}
        <input type="range" min="35000" max="45000" step="500" value={data.budget} onChange={e => update({ budget: Number(e.target.value) })} />
      </label>
      <Choices label="Minimum range" value={filter} options={ranges} select={value => ces ? update({minimum:values[ranges.indexOf(value)]}) : setChoice(value)} />
      {vehicles.map((vehicle, model) => <button key={vehicle.name} aria-pressed={model === data.model}
        disabled={vehicle.price > data.budget || range(vehicle.range) < parseInt(filter, 10)}
        onClick={() => update({ model })}>{vehicle.name} · {money(vehicle.price)} · {range(vehicle.range)}{unit}</button>)}
      <p>{car.price > data.budget || range(car.range) < parseInt(filter, 10) ?
        "Your current car is outside these filters. Adjust the criteria or select another model." : car.name + " fits both filters."}</p>
    </>;
    }
    case "browser": return <>
      <p className="bubble">Find a nearby dealer for the {car.name}.</p>
      <p>Agent simulation · {car.name} → Inventory → Dealer review</p>
      {!phase ? <button className="primary" onClick={() => setPhase(1)}>Run agent search</button> : <>
        <Choices label="In stock · choose a dealer" options={["Central", "Westside"]} value={choice} select={setChoice} />
        {choice && action("Approve " + choice, { dealer: choice, approved: true })}
        {data.approved && data.dealer === choice && <Result>Selected dealer · {data.dealer}</Result>}
      </>}
    </>;
    case "configure": return <>
      {select("Paint finish", "color", ["Ocean blue", "Pearl white", "Graphite"])}
      <h3>{car.name} · {money(total)}</h3>
      <p>{data.consent ? "ON.Match · " + reason : "Explore compatible accessories for this model."}</p>
      {(data.consent ? [[accessory, price]] : Object.values(profiles).map(row => row.slice(1, 3))).map(([name, cost]) =>
        <button key={name} aria-pressed={data.extra === name} onClick={() => update(data.extra === name ? { extra: null, cost: 0 } : { extra: name, cost })}>
          {data.extra === name ? "Remove " : "Add "}{name} · {money(cost)}
        </button>)}
      {data.extra && data.consent && data.extra !== accessory && action("Remove " + data.extra, { extra: null, cost: 0 })}
    </>;
    case "test": return <>
      {select("Select a showroom", "dealer", ["Central", "Westside"], { test: null })}
      <Choices label={"Drive the " + car.name} value={choice} select={setChoice} options={["Fri 14:00", "Sat 10:00", "Sun 15:30"]} />
      {choice && !data.test?.endsWith(choice) && action("Confirm test drive", { test: car.name + " · " + data.dealer + " · " + choice })}
      {data.test && <Result>{data.test} · {data.journey ? "Drive completed" : "Test drive confirmed"}</Result>}
      {data.test && (!choice || data.test.endsWith(choice)) && (data.journey ?
        <button className="primary" onClick={() => go("follow")}>Open follow-up email</button> :
        <button className="primary" onClick={() => update(completeDrive(data))}>Complete test drive</button>)}
    </>;
    case "follow": return <EmailConversation data={data} update={update} />;
    case "quote": return <>
      <h3>{car.name} · {data.color}</h3>
      <p>Base {money(car.price)} · {data.extra || "No extras"} {money(data.cost || 0)}</p>
      <Result>Configured price · {money(total)}</Result>
      {select("Send your preference to sales", "offer", ["Pay in full", "Request financing", "Discuss trade-in"])}
      {data.offer && <p>Sales request saved · {data.offer}</p>}
    </>;
    case "shop": return <>
      {select("Checkout module", "shipping", ["Dealer pickup", "Home delivery"], { order: null })}
      <label><input type="checkbox" checked={!!data.plan} onChange={e => update({ plan: e.target.checked, order: null })} /> Include care plan · $350</label>
      <h3>{car.name} · {money(total + (data.plan ? 350 : 0))}</h3>
      {data.order ? <Result>Order AU-1024 · {data.shipping}</Result> : action("Confirm demo order", { order: true, shipping: data.shipping || "Dealer pickup" })}
    </>;
    case "delivery": return <>
      <p>{data.order ? "Order AU-1024" : "Sample order"} · {car.name} · {data.shipping || "Dealer pickup"}</p>
      {select("Choose your handover", "handover", ["Friday morning", "Saturday afternoon"], { delivered: false })}
      {data.delivered ? <Result>Welcome to your {car.name}, Oliver.</Result> : data.handover && action("Simulate handover", { delivered: true })}
    </>;
    case "activate": return <>
      {select("Preferred notification channel", "channel", ["In-app", "Email", "SMS"])}
      {select("Companion app", "feature", ["Charging alerts", "Remote climate", "Trip history"])}
      {data.feature && <Result>{data.feature} activated · {data.channel}</Result>}
    </>;
    case "trip": return <>
      <label>Trip distance · {data.distance} km
        <input type="range" min="100" max="1200" step="50" value={data.distance} onChange={e => update({ distance: Number(e.target.value) })} />
      </label>
      <p>{car.name} · {car.range} km estimated range per full charge</p>
      <Result>Estimated charging stops · {Math.ceil(data.distance / car.range) - 1}</Result>
    </>;
    case "care": return <>
      <p>Maintenance reminder · {data.channel}</p>
      {select("Simulate odometer reading", "mileage", ["8,000 km", "10,000 km", "12,000 km"])}
      {data.mileage && <Result>{data.mileage === "8,000 km" ? "Next inspection in 2,000 km." : "Your annual inspection is due. Explore service options."}</Result>}
    </>;
    case "loyalty": return <>
      <p>{data.ticket && data.ticket.status !== "Resolved" ? "Your service case is still open. Promotional messages are paused." : "Your owner benefits are ready."}</p>
      {select("Choose an owner benefit", "reward", ["Charging credit", "Accessory voucher", "Workshop discount"], { redeemed: false })}
      {data.reward && (data.redeemed ? <Result>{data.reward} saved in your wallet.</Result> : action("Redeem points", { redeemed: true }))}
    </>;
    case "renew": return <>
      <p>Oliver, what would you like to do with your {car.name}?</p>
      {select("Next step", "intent", ["Keep my car", "Explore an upgrade", "Trade in"])}
      {data.intent && <Result>{data.intent === "Keep my car" ? "Next owner check-in scheduled." : "An advisor will review your " + car.name + " and prepare options."}</Result>}
    </>;
    case "lookup":
    case "booking":
    case "complaint": return <Service {...{ id, data, update, car, go }} />;
    default: return null;
  }
}
