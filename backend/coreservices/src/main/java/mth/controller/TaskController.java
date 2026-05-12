package mth.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import mth.models.Task;
import mth.services.TaskService;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/taskservice")
public class TaskController {

	@Autowired
	TaskService TS;
	
	@GetMapping("/tasks")
	public Object getAllTasks(@RequestHeader("Token") String token) {
		return TS.getAllTasks(token);
	}
	
	@GetMapping("/mytasks")
	public Object getMyTasks(@RequestHeader("Token") String token) {
		return TS.getMyTasks(token);
	}
	
	@PostMapping("/tasks")
	public Object createTask(@RequestHeader("Token") String token, @RequestBody Task T) {
		return TS.createTask(token, T);
	}
	
	@PutMapping("/tasks")
	public Object updateTask(@RequestHeader("Token") String token, @RequestBody Task T) {
		return TS.updateTask(token, T);
	}
}