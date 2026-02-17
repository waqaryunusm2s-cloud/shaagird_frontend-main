
import HTTP from '../utils/HTTP';

class SponsoredService {
	fetchSponsorKidsByMentor = (user_id) => {
		return HTTP.get('/admin/sponsor/kids',{
			params:{
				mentor_id:user_id,
			}
		})
	};

	updateKidToBeSponsor = (data) => {
		return HTTP.put('/admin/sponsor/kid/status-to-be-sponsor',data)
	};
	addSponsor = (data) => {
		return HTTP.post('/admin/sponsor/add',data)
	};

}

export default new SponsoredService();
