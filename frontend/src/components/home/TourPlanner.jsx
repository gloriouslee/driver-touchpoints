import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play, X } from "lucide-react";
import { audiences, drivers, durations, tourFrom, tourData, tourParams } from "../../data/tours";
import { chapters } from "../../data/ces";
import { money, searchIntents, vehicles } from "../../data/showcase";
import { img } from "../../data/images";
import "./tour-planner.css";

export default function TourPlanner({ query, close }) {
  const dialog = useRef(null);
  const [options, setOptions] = useState(() => {
    const initial = new URLSearchParams(query);
    if (!audiences.some(item => item.id === initial.get("tour"))) initial.set("tour", audiences[0].id);
    return initial;
  });
  const plan = tourFrom(options);
  const { audience, driver, duration, stops } = plan;
  const path = "/ces?" + tourParams(plan);
  const vehicle = vehicles[tourData(plan).model];

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  function choose(key, value) {
    const next = new URLSearchParams(options);
    next.set(key, value);
    setOptions(next);
  }

  return <dialog ref={dialog} className="tour-planner" aria-labelledby="plan-title" onCancel={close} data-lenis-prevent>
    <button className="plan-close" aria-label="Close tour planner" onClick={close}><X size={20}/></button>
    <section className="plan-settings">
      <h2 id="plan-title" className="display-title">Your tour</h2>
      <fieldset>
        <legend>What’s your role?</legend>
        <div className="plan-choices">
          {audiences.map(item =>
            <button key={item.id} aria-pressed={audience === item} onClick={() => choose("tour", item.id)}>{item.name}</button>
          )}
        </div>
      </fieldset>
      <label>Oliver’s driver profile
        <select value={driver.id} onChange={event => choose("driver", event.target.value)}>
          {drivers.map(item => <option key={item.id} value={item.id}>{item.profile}</option>)}
        </select>
      </label>
      <fieldset>
        <legend>Time available</legend>
        <div className="plan-choices plan-time">
          {durations.map(seconds =>
            <button key={seconds} aria-pressed={duration === seconds} onClick={() => choose("duration", seconds)}>
              {seconds === 180 ? "3 min" : seconds + " sec"}
            </button>
          )}
        </div>
      </fieldset>
    </section>
    <section className="plan-preview" aria-live="polite">
      <div className="plan-photo" style={{backgroundImage: "linear-gradient(0deg,#071840 0%,#07184045 100%),url(" + img(driver.photo) + ")"}}>
        <small>Oliver · {money(driver.budget)} budget · {vehicle.name}</small>
        <h3>{searchIntents[driver.profile][0]}</h3>
      </div>
      <div className="plan-stops">
        <p>{audience.focus}</p>
        <ol>{stops.map(({ index, seconds }) =>
          <li key={index}><strong>{chapters[index].label}</strong>
            <span>{index === 7 ? "AI readiness" : chapters[index].product.split(" · ")[0]}</span>
            <time>{seconds}s</time>
          </li>)}</ol>
      </div>
    </section>
    <div className="plan-launch">
      <Link to={path}>Start my tour <ArrowRight size={18}/></Link>
      <Link to={path + "&play=1"}><Play size={16}/> Auto play</Link>
    </div>
  </dialog>;
}
