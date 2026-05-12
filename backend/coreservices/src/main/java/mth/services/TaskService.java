package mth.services;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import mth.models.Task;
import mth.models.Users;
import mth.repository.TaskRepository;
import mth.repository.UsersRepository;

@Service
public class TaskService {
	
	@Autowired
	TaskRepository TR;
	
	@Autowired
	UsersRepository UR;
	
	@Autowired
	JwtService JWT;
	
	public Object getAllTasks(String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			Map<String, Object> payload = JWT.validateJWT(token);
			String email = (String) payload.get("username");
			Users U = (Users) UR.findByEmail(email);
			
			List<Task> tasks = TR.findAll();
			response.put("code", 200);
			response.put("tasks", tasks);
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	public Object getMyTasks(String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			Map<String, Object> payload = JWT.validateJWT(token);
			String email = (String) payload.get("username");
			Users U = (Users) UR.findByEmail(email);
			
			List<Task> tasks = TR.findTasksByAssignedTo(U.getId());
			response.put("code", 200);
			response.put("tasks", tasks);
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	@Transactional
	public Object createTask(String token, Task T) {
		Map<String, Object> response = new HashMap<>();
		try {
			Map<String, Object> payload = JWT.validateJWT(token);
			String email = (String) payload.get("username");
			Users U = (Users) UR.findByEmail(email);
			
			T.setCreatedBy(U.getId());
			T.setStatus("pending");
			TR.save(T);
			response.put("code", 200);
			response.put("message", "Task created successfully.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	@Transactional
	public Object updateTask(String token, Task T) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			TR.save(T);
			response.put("code", 200);
			response.put("message", "Task updated successfully.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
}