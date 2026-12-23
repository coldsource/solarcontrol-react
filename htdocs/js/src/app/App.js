import {API as ProtocolAPI} from '../websocket/API.js';
import {Device as ProtocolDevice} from '../websocket/Device.js';
import {Config} from '../websocket/Config.js';
import {Global} from '../meter/Global.js';
import {Summary} from '../meter/Summary.js';
import {DevicesElectrical} from '../device/DevicesElectrical.js';
import {DevicesHT} from '../device/DevicesHT.js';
import {BatteryState} from '../device/BatteryState.js';
import {Energy} from '../logs/Energy.js';
import {Configs} from '../config/Configs.js';
import {Loader} from '../ui/Loader.js';

export class App extends React.Component
{
	constructor(props) {
		super(props);

		let url = new URL(document.location);
		let get = new URLSearchParams(url.search);

		this.state = {
			get: get,
			error: '',
			message: '',
			loader: false
		};

		let self = this;
		window.onpopstate = (e) => {
			self.changeURL(document.location.search);
			return true;
		};

		this.api = new ProtocolAPI();
		this.devices = new ProtocolDevice();
		this.config = new Config();
		this.api.connect();

		App.instance = this;
	}

	getPath() {
		return this.state.get.has('loc')?this.state.get.get('loc'):'';
	}

	changeURL(path, data = {})
	{
		let get = new URLSearchParams(path);

		window.history.pushState('','',path);

		this.setState({
			get: get,
			data: data
		});
	}

	renderError() {
		if(this.state.error=='')
			return ;

		setTimeout(() => this.setState({error: ''}), 5000);

		return (
			<div className="error" onClick={() => this.setState({error: ''})}>
				{this.state.error}
			</div>
		);
	}

	renderMessage() {
		if(this.state.message=='')
			return ;

		setTimeout(() => this.setState({message: ''}), 3000);

		return (
			<div className="message" onClick={() => this.setState({message: ''})}>
				{this.state.message}
			</div>
		);
	}

	renderScreen() {
		let path = this.getPath();

		if(path=='' || path=='meter')
			return (<Global />);
		else if(path=='deviceselectrical')
			return (<DevicesElectrical />);
		else if(path=='devicesht')
			return (<DevicesHT />);
		else if(path=='batterystate')
			return (<BatteryState />);
		else if(path=='energy')
			return (<Energy />);
		else if(path=='config')
			return (<Configs />);
	}

	renderLoader() {
		if(!this.state.loader)
			return;

		return (<Loader />);
	}

	renderMenuBattery() {
		const battery = this.devices.GetBattery();
		const path = this.getPath();

		if(battery===null)
			return;

		if(!battery.enabled)
			return;

		return (<i className={"scf scf-battery" + ((path=='batterystate')?' active':'')} onClick={() => this.changeURL('?loc=batterystate')}></i>);
	}

	renderMenu() {
		const path = this.getPath();

		return (
			<div className="menu">
				<i className={"scf scf-meter" + ((path=='meter' || path=='')?' active':'')} onClick={() => this.changeURL('?loc=meter')} />
				<i className={"scf scf-plug" + ((path=='deviceselectrical')?' active':'')} onClick={() => this.changeURL('?loc=deviceselectrical')} />
				<i className={"scf scf-weather" + ((path=='devicesht')?' active':'')} onClick={() => this.changeURL('?loc=devicesht')} />
				{this.renderMenuBattery()}
				<i className={"scf scf-electricity" + ((path=='energy')?' active':'')} onClick={() => this.changeURL('?loc=energy')} />
				<i className={"scf scf-settings" + ((path=='config')?' active':'')} onClick={() => this.changeURL('?loc=config')} />
			</div>
		);
	}

	render() {
		if(this.getPath()=='summary')
			return (<Summary />);

		return (
			<div className="sc-app">
				{this.renderLoader()}
				{this.renderMenu()}
				<div>
					{this.renderScreen()}
				</div>

				{this.renderError()}
				{this.renderMessage()}
			</div>
		);
	}
}

App.error = (msg) => {
	App.instance.setState({error: msg});
}

App.message = (msg) => {
	App.instance.setState({message: msg});
}

App.loader = (enabled) => {
	App.instance.setState({loader: enabled});
}

let el = document.getElementById('main');
const root = ReactDOM.createRoot(el);
root.render(React.createElement(App, {}));
